import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { INTERVAL_TYPES, ISaleByIntervalRequestBody, ORDER_STATUS_EXCLUDE_LAY_BY } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToNumber,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import {
  compareAsc,
  endOfDay,
  endOfMonth,
  endOfQuarter,
  startOfDay,
  startOfMonth,
  startOfQuarter,
} from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sales-by-period',
  templateUrl: './sales-by-interval.component.html',
  styleUrls: ['./sales-by-interval.component.scss'],
})
export class SalesByIntervalComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  allColumns: ITableColumn[] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  page = 1;
  readonly reportId = REPORT_IDS.SALES_BY_INTERVAL;

  INTERVAL_TYPES = INTERVAL_TYPES;
  EXCLUDE_LAY_BY = ORDER_STATUS_EXCLUDE_LAY_BY;
  interval = null;

  @ViewChild('intervalTmp', { static: true }) intervalTmp: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();

  queryParams = {
    sites: null
  };

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private saleService: SaleService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'sales_by_interval';
    this.filterForm = this.fb.group({
      sites: null,
      dateRange: [[new Date(), new Date()]],
      interval: [INTERVAL_TYPES.DAY, Validators.required],
    });
    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, interval } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = null;
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      interval,
    };
    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  getReportData(body?: ISaleByIntervalRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReport(request: ISaleByIntervalRequestBody, page = 1) {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.saleService
      .retrieveSaleReportByInterval<IRowData>({
        ...request,
        page,
        size: this.pageSize,
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows.map((row, index) => {
          let [from, to] = this.getRowDateRange(row._time, request.interval);
          if (index === rows.length - 1) {
            from = from <= request.from ? request.from : from;
          }
          if (index === 0) {
            to = to <= request.to ? to : request.to;
          }
          return { ...row, from, to };
        });
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;
        this.page = page;
        this.interval = request.interval;
        this.queryParams = {
          sites: request.sites
        }
      });
  }

  getRowDateRange(time, interval) {
    time = stringToNumber(time);
    switch (interval) {
      case INTERVAL_TYPES.MONTH:
        return [startOfMonth(time).valueOf(), endOfMonth(time).valueOf()];
      case INTERVAL_TYPES.QUARTER:
        return [startOfQuarter(time).valueOf(), endOfQuarter(time).valueOf()];
      default:
        return [startOfDay(time).valueOf(), endOfDay(time).valueOf()];
    }
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('sales_by_interval'),
      file_name: this.transloco.translate('sales_by_interval.filename'),
      sheet_name: this.transloco.translate('sales_by_interval.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco).map(col => {
            if (col.name === '_time') {
              return {
                ...col,
                type: this.interval === INTERVAL_TYPES.DAY ? TABLE_DATA_TYPES.DATE : this.interval,
              }
            }
            return { ...col }
          });
          return this.saleService.downloadSaleReportByInterval({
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
          })
        }),
        finalize(() => this.isExporting = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }

  private buildRequestBody(formValue?: any): ISaleByIntervalRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, dateRange, interval } = value;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = {};
    }

    return {
      ...dateRangeSelected,
      sites,
      interval,
    } as ISaleByIntervalRequestBody;
  }

  private updateLocationAndState(body: ISaleByIntervalRequestBody) {
    const query = this.mergeQuery(body, [
      'from',
      'to',
      'sites',
      'interval',
      'page',
    ]);
    if (body.sites) {
      query.sites = arrayToStringOrNull(body.sites);
    }

    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'interval',
        key: '_time',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.intervalTmp,
      },
      {
        title: 'total',
        key: '_total',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'revenue',
        key: '_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'paid',
        key: '_paid',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'paid_by_giftcard',
        key: '_paid_by_giftcard',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'paid_by_cash',
        key: '_paid_by_cash',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'paid_by_eftpos',
        key: '_paid_by_eftpos',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'paid_by_voucher',
        key: '_paid_by_voucher',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'to_pay',
        key: '_to_pay',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'discount',
        key: '_discount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
      {
        title: 'surcharge',
        key: '_surcharge',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
      {
        title: 'tax',
        key: '_tax',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
      {
        title: 'coupon',
        key: '_discount_coupon',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
      {
        title: 'rewards',
        key: '_discount_reward',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
    ];
  }
}
