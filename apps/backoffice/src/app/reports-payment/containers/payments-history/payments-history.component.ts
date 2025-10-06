import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IPaymentRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { PaymentService } from '@bo/core/services/data/payment.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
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
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-payments-history',
  templateUrl: './payments-history.component.html',
  styleUrls: ['./payments-history.component.scss'],
})
export class PaymentsHistoryComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  SaleDetailUrl = SaleDetailUrl;

  rows: IRowData[] = [];
  refData: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  dynamicColumns: ITableColumn[] = [];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.PAYMENT_HISTORY;

  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get paymentMethods(): FormControl {
    return this.filterForm.get('payment_methods') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  @ViewChild('saleNoTmp', { static: true }) saleNoTmp: TemplateRef<
    ICellContext
  >;

  destroyed$ = new Subject<void>();
  page = 1;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private paymentService: PaymentService,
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
    this.header.title = 'payments-history';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: [[]],
      payment_methods: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, payment_methods } = query;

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
      payment_methods: stringToArrayOrNull(payment_methods),
      dateRange,
    };
    this.filterForm.patchValue(pendingValue);

    this.getReport(this.buildPaymentHistoryRequest(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReport(this.buildPaymentHistoryRequest());
  }

  onSubmit() {
    this.updateLocationAndState(this.buildPaymentHistoryRequest());
  }

  fetchData($event: { page?: number }) {
    this.getReport(this.buildPaymentHistoryRequest(), $event.page);
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.paymentService
      .retrievePaymentHistory<IRowData>({
        ...request,
        page,
        size: this.pageSize,
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.refData = meta.agg;
          this.numberOfRows = this.refData._no_of_rows;
          this.page = page;
        }
      });
  }

  buildPaymentHistoryRequest(formValue?: any): IPaymentRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, payment_methods, dateRange } = value;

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
      payment_methods: (payment_methods || []).length ? payment_methods : null,
    } as IPaymentRequestBody;
  }

  private updateLocationAndState(body: IPaymentRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'payment_methods', 'page'],
      false,
    );
    ['sites', 'payment_methods'].forEach(
      key => (query[key] = arrayToStringOrNull(body[key])),
    );

    this.updateCurrentLocation({ queryParams: query });
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId =>
        this.employeeService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId,
        ),
      ),
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildPaymentHistoryRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('payments-history'),
      file_name: this.transloco.translate('payments-history.filename'),
      sheet_name: this.transloco.translate('payments-history.filename'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.paymentService.downloadPaymentHistory({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols,
                  selector: 'rows',
                },
              ],
            },
          });
        }),
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'site_group',
        key: '_site_group',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'sites',
        key: '_site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'date',
        key: '_created_at',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true,
      },
      {
        title: 'time',
        key: '_created_at',
        dataType: TABLE_DATA_TYPES.TIME,
        defaultShow: true,
      },
      {
        title: 'order_no',
        key: '_sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.saleNoTmp,
      },
      {
        title: 'cashier',
        key: '_cashier',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'customer',
        key: '_customer_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'phone_number',
        key: '_customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'methods',
        key: '_method_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'payments',
        key: '_amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
    ];
  }
}
