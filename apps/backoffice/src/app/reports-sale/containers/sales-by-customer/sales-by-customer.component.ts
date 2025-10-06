import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ISalesByCustomerReportBody, ORDER_STATUS_EXCLUDE_LAY_BY } from '@bepos/models-v1';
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
import { PaymentMethodService } from '@bo/core/services/data/payment-method.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { NzModalService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sales-by-customer',
  templateUrl: './sales-by-customer.component.html',
  styleUrls: ['./sales-by-customer.component.scss'],
})

export class SalesByCustomerComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get customers(): FormControl {
    return this.filterForm.get('customers') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private saleService: SaleService,
    private paymentMethod: PaymentMethodService,
    private header: HeaderService,
    private modalService: NzModalService,
    location: Location,
    activatedRoute: ActivatedRoute,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [
    {
      title: 'customer_name',
      key: '_customer_name',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true,
    },
    {
      title: 'customer_no',
      key: '_customer_code',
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
      title: 'no_of_order',
      key: '_no_of_orders',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true,
    },
    {
      title: 'total',
      key: '_total',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
    {
      title: 'paid',
      key: '_paid',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      align: 'right',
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
      title: 'total_revenue',
      key: '_revenue',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
  ];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.SALES_BY_CUSTOMER;
  ORDER_STATUS_EXCLUDE_LAY_BY = ORDER_STATUS_EXCLUDE_LAY_BY;
  queryParams = {
    sites: null,
    dateRange: [null, null],
  };

  @ViewChild('customerTmp', { static: true }) customerTmp: TemplateRef<ICellContext>;
  @ViewChild('noOfOrderTmp', { static: true }) noOfOrderTmp: TemplateRef<ICellContext>;
  @ViewChild('paidTmp', { static: true }) paidTmp: TemplateRef<ICellContext>;
  @ViewChild('paidTotalTmp', { static: true }) paidTotalTmp: TemplateRef<ICellContext>;

  filterForm: FormGroup;

  destroyed$ = new Subject<void>();
  page = 1;

  showPaymentDetail(cusId) {
    this.paymentMethod.customerId = cusId;
    this.paymentMethod.bodyRequest = this.buildSalesByCustomerRequest();
    this.modalService.create({
      nzTitle: this.transloco.translate('payment_method_detail'),
      nzContent: this.modalContent,
      nzFooter: '<div></div>',
      nzBodyStyle: { padding: '0px' },
      nzWidth: '600px',
    });
  }

  brOnInit() {
    this.header.title = 'sales-by-customer';
    this.allColumns = this.allColumns.map(col => {
      if (col.key === '_customer_name') {
        return {
          ...col,
          templateRef: this.customerTmp,
        };
      } else if (col.key === '_no_of_orders') {
        return {
          ...col,
          templateRef: this.noOfOrderTmp,
        };
      } else if (col.key === '_paid') {
        return {
          ...col,
          templateRef: this.paidTmp,
          totalTemplateRef: this.paidTotalTmp,
        };
      }
      return { ...col };
    });

    this.filterForm = this.fb.group({
      sites: null,
      customers: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { sites, customers } = query;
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
      customers: stringToArrayOrNull(customers),
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildSalesByCustomerRequest(pendingValue);
    this.getReportData(body, page);

  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: ISalesByCustomerReportBody, page = 1) {
    body = body || this.buildSalesByCustomerRequest();
    this.getReport(body, page);
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.gotoPage(1);
  }

  gotoPage(page = 1) {
    const body = this.buildSalesByCustomerRequest();
    this.updateLocationAndState({
      ...body,
      page,
    });
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.saleService
      .retrieveSalesByCustomerReport<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$),
      ).subscribe(({ rows, meta }) => {
      this.rows = rows;
      this.rowTotal = meta.agg;
      this.numberOfRows = +this.rowTotal._no_of_rows;

      const { sites, from, to } = request;
      this.queryParams = {
        sites: sites ? sites.join(',') : null,
        dateRange: [from, to],
      };
      this.page = page;
    });
  }

  private updateLocationAndState(body: ISalesByCustomerReportBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'customers', 'page'],
      {
        includeNullOrUndefined: true,
        convertUndefinedToNull: true,
      },
    );
    query.sites = arrayToStringOrNull(body.sites);

    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildSalesByCustomerRequest(formValue?: any): ISalesByCustomerReportBody {
    const value = formValue || this.filterForm.value;
    const { sites, customers, dateRange } = value;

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
      customers: customers ? customers : null,
    } as ISalesByCustomerReportBody;
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId)),
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildSalesByCustomerRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('sales-by-customer'),
      file_name: this.transloco.translate('sales-by-customer.filename'),
      sheet_name: this.transloco.translate('sales-by-customer.filename'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.saleService.downloadSalesByCustomerReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols,
                },
              ],
            },
          });
        }),
        finalize(() => this.isExporting = false),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }
}
