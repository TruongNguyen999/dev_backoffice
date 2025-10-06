import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ISaleAdjustmentReportBody, ORDER_STATUS_EXCLUDE_LAY_BY } from '@bepos/models-v1';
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
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sale-by-discount-program',
  templateUrl: './sales-by-adjustment-program.component.html',
  styleUrls: ['./sales-by-adjustment-program.component.scss']
})
export class SalesByAdjustmentProgramComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  page = 1;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.SALES_BY_ADJUSTMENT_PROGRAM;
  ORDER_STATUS_EXCLUDE_LAY_BY = ORDER_STATUS_EXCLUDE_LAY_BY;

  queryParams = {
    sites: null,
    adjustments: null,
    from: null,
    to: null
  };

  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get adjustments(): FormControl {
    return this.filterForm.get('adjustments') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  @ViewChild('noOfOrderTmp', { static: true }) noOfOrderTmp: TemplateRef<ICellContext>;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private saleService: SaleService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'sales_by_adjustment_program';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: null,
      adjustments: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brOnSameNavigation(): void {
    const body = this.buildRequestBody();
    this.getReport(body, this.page);
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query).length <= 0) {
      return;
    }
    const { sites, adjustments } = query;
    let { from, to, page = 1 } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }
    const pendingValue = {
      sites: stringToArrayOrNull(sites),
      dateRange,
      adjustments: stringToArrayOrNull(adjustments)
    };
    this.filterForm.patchValue(pendingValue);

    // this form is valid, submit form
    const body = this.buildRequestBody(pendingValue);
    body.page = page;
    this.getReport(body, page);
  }

  gotoPage(page = 1) {
    const body = this.buildRequestBody();
    this.updateLocationAndState({
      ...body,
      page
    });
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'adjustment_program',
        key: '_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'no_of_sales',
        key: '_no_of_orders',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.noOfOrderTmp,
        align: 'right'
      },
      // {
      //   title: 'sub_total',
      //   key: '_subtotal',
      //   dataType: TABLE_DATA_TYPES.CURRENCY,
      //   defaultShow: true
      // },
      {
        title: 'discount',
        key: '_amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'revenue',
        key: '_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
    ];
  }

  onSubmit() {
    this.gotoPage(1);
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.queryParams = {
      sites: request.sites ? request.sites.join(',') : null,
      adjustments: request.adjustments ? request.adjustments.join(',') : null,
      from: request.from,
      to: request.to
    };
    this.saleService
      .retrieveDiscountReport<IRowData>({
        ...request,
        page,
        size: this.pageSize
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;
        this.page = page;
      });
  }

  buildRequestBody(formValue?: any): ISaleAdjustmentReportBody {
    const value = formValue || this.filterForm.value;
    const { sites, adjustments, dateRange } = value;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1])
      };
    } else {
      dateRangeSelected = {};
    }

    return {
      ...dateRangeSelected,
      sites,
      adjustments: adjustments ? adjustments : null
    } as ISaleAdjustmentReportBody;
  }

  private updateLocationAndState(body: ISaleAdjustmentReportBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'page'],
      {
        includeNullOrUndefined: true,
        convertUndefinedToNull: true
      }
    );

    ['sites', 'adjustments'].forEach(key =>
      query[key] = arrayToStringOrNull(body[key])
    );
    this.updateCurrentLocation({
      queryParams: query
    });
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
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
      title: this.transloco.translate('adjustment_program'),
      file_name: this.transloco.translate('adjustment_program.filename'),
      sheet_name: this.transloco.translate('adjustment_program.filename')
    };
    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.saleService.downloadDiscountReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols: cols.map(c => {
                    if (c.name === '_no_of_orders') {
                      return { ...c, type: TABLE_DATA_TYPES.NUMBER };
                    }
                    return c;
                  }),
                },
              ],
            },
          });
        }),
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false))
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }
}
