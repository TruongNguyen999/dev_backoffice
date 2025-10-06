import { createBrowserLoggingCallback } from '@angular-devkit/build-angular/src/browser';
import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IOnHoldSalesReportBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { IQueries } from '@bo/shared/services/report-sales.service';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

const OnHoldSalesColumns: ITableColumn[] = [
  {
    title: 'site_group',
    key: '_site_group_name',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'site',
    key: '_site_name',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'no_of_layby',
    key: '_no_of_layby',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right'
  },
  {
    title: 'no_of_onaccount',
    key: '_no_of_onaccount',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right'
  },
  {
    title: 'revenue',
    key: '_revenue',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    title: 'paid',
    key: '_paid',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    title: 'paid_by_giftcard',
    key: '_paid_by_giftcard',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'paid_by_voucher',
    key: '_paid_by_voucher',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'to_pay',
    key: '_to_pay',
    defaultShow: true,
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    title: 'total',
    key: '_total',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
];

@Component({
  selector: 'be-onhold-sales',
  templateUrl: './onhold-sales.component.html',
  styleUrls: ['./onhold-sales.component.scss']
})
export class OnholdSalesComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  allColumns = OnHoldSalesColumns;
  reportId = REPORT_IDS.ONHOLD_SALES;
  isLoading = false;
  isExporting = false;
  customRenders = [];
  rows: IRowData[] = [];
  rowTotal = {};
  isOptimisticUpdate = false;

  filterForm: FormGroup;
  get siteGroup(): FormControl {
    return this.filterForm.get('siteGroup') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  onholdQueries: IQueries = {};

  @ViewChild('noOfLayby', { static: true }) noOfLaybyRef: TemplateRef<any>;
  @ViewChild('noOfOnAccount', { static: true }) noOfOnAccountRef: TemplateRef<any>;

  constructor(
    private fb: FormBuilder,
    private appCtx: AppContext,
    router: Router,
    private saleService: SaleService,
    private header: HeaderService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    location: Location,
    activatedRoute: ActivatedRoute
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'reports_onhold_sales';
    this.allColumns = this.allColumns.map(col => {
      if (col.key === '_no_of_layby') {
        return {
          ...col,
          templateRef: this.noOfLaybyRef
        };
      } else if (col.key === '_no_of_onaccount') {
        return {
          ...col,
          templateRef: this.noOfOnAccountRef
        };
      }
      return {
        ...col
      };
    });
    this.filterForm = this.fb.group({
      siteGroup: '',
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query).length <= 0) {
      return;
    }
    const { sites } = query;
    let { from, to } = query;
    from = stringToNumber(from);
    to = stringToNumber(to);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      siteGroup: stringToArrayOrNull(sites),
      dateRange
    };
    this.filterForm.patchValue(pendingValue);

    const body = this.buildRequestBody(pendingValue);
    this.fetchData(body);
  }

  brOnSameNavigation(): void {
    const body = this.buildRequestBody();
    this.fetchData(body);
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private getColumns() {
    return this.appCtx.employeeId$.pipe(
      switchMap(employeeId =>
        this.employeeService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId
        )
      )
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('reports_onhold_sales'),
      file_name: this.transloco.translate('reports_onhold_sales.filename'),
      sheet_name: this.transloco.translate('reports_onhold_sales.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);

          return this.saleService.downloadOnHoldSalesReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols
                }
              ]
            }
          });
        }),
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false))
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  onSubmit() {
    const body = this.buildRequestBody();
    this.updateLocationAndState(body);
  }

  private updateLocationAndState(body: IOnHoldSalesReportBody) {
    const { sites } = body;
    const query = this.mergeQuery(body, ['from', 'to'], {
      includeNullOrUndefined: true,
      convertUndefinedToNull: true
    });
    query.sites = arrayToStringOrNull(sites);
    this.updateCurrentLocation({
      queryParams: query
    });
  }

  fetchData(body: IOnHoldSalesReportBody) {
    this.isLoading = true;
    this.saleService
      .retrieveOnHoldSalesReport(body)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: value => {
          this.rows = value.rows;
          this.rowTotal = value.meta.agg;
          this.onholdQueries = {
            ...this.onholdQueries,
            from: body.from,
            to: body.to
          };
        }
      });
  }

  private buildRequestBody(formValue?: any): IOnHoldSalesReportBody {
    const value = formValue || this.filterForm.value;
    const { siteGroup, dateRange } = value;
    let body = {
      sites: null,
      from: null,
      to: null,
    };

    body.sites = siteGroup || null;
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      body = {
        ...body,
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1])
      };
    }

    return body;
  }
}
