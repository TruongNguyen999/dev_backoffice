import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { ISaleDetailResponse } from '@bo/core/services/data/models/response-vm';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { ReportSalesService } from '@bo/shared/services/report-sales.service';
import { getColumns } from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, first, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';

const allItemColumns: ITableColumn[] = [
  {
    title: 'code',
    key: 'code',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'product_name',
    key: 'name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'variant',
    key: 'variant_values',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'sku_barcode',
    key: 'bar_code',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'quantity',
    key: 'quantity',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'net',
    key: 'net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'discount',
    key: 'discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'coupon',
    key: 'discount_coupon',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'reward_discount',
    key: 'discount_reward',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'surcharge',
    key: 'surcharge',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'tax',
    key: 'tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'paid_by_giftcard',
    key: 'paid_by_giftcard',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'paid_by_voucher',
    key: 'paid_by_voucher',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'revenue',
    key: 'revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'notes',
    key: 'notes',
    dataType: TABLE_DATA_TYPES.TEXT,
  }
];
const allPaymentColumns: ITableColumn[] = [
  {
    title: 'location',
    key: 'site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'date_time',
    key: 'created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'amount',
    key: 'amount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'payment_method',
    key: 'payment_method',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
];

@Component({
  selector: 'be-sale-detail',
  templateUrl: './sale-detail.component.html',
  styleUrls: ['./sale-detail.component.scss']
})
export class SaleDetailComponent implements OnInit, OnDestroy {

  readonly reportId = REPORT_IDS.OVERALL_SALES_BY_ORDER;
  readonly paymentReportId = REPORT_IDS.OVERALL_SALES_BY_ORDER_PAYMENT;
  itemColumns = allItemColumns;
  paymentColumns = allPaymentColumns;
  orderInfo: ISaleDetailResponse = {} as ISaleDetailResponse;
  rows: IRowData[] = [];
  paymentRows: IRowData[] = [];

  isLoading = false;
  isExporting = false;

  private destroyed$ = new Subject<void>();
  constructor(
    private location: Location,
    private reportSalesService: ReportSalesService,
    private saleService: SaleService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private appCtx: AppContext,
    private header: HeaderService,
  ) { }

  ngOnInit() {
    this.header.title = 'order_detail';
    this.isLoading = true;
    this.appCtx.user$.pipe(
      first(),
      switchMap(userInfo => this.saleService.retrieveSaleDetail({
        ...this.buildSaleDetailRequest(),
        is_include_gc: userInfo.is_include_gc
      })),
      finalize(() => this.isLoading = false),
      takeUntil(this.destroyed$)
    ).subscribe(({ _items, _payments, ...rest }) => {
      this.rows = _items;
      this.paymentRows = _payments;
      this.orderInfo = rest as ISaleDetailResponse;
    })
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  goBack() {
    this.location.back();
  }

  buildSaleDetailRequest() {
    const snapshot = this.activatedRoute.snapshot;
    const order_id = snapshot.paramMap.get('order_id');
    // let from = +snapshot.queryParamMap.get('from');
    // let to = +snapshot.queryParamMap.get('to');
    // if (
    //   !this.reportSalesService.currentQueries['sites'] ||
    //   !order_id
    // ) {
    //   return this.router.navigateByUrl('/dashboard');
    // }
    //
    // from = from || null;
    // to = to || null;

    return {
      id: order_id
    }
  }

  private getColumns() {
    return this.appCtx.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildSaleDetailRequest(),
      page: 1,
      size: 100000
    };
    const meta = {
      title: this.transloco.translate('sale-detailed'),
      file_name: this.transloco.translate('sale-detailed.filename'),
      sheet_name: this.transloco.translate('sale-detailed.filename'),
    };

    this.getColumns().pipe(
      withLatestFrom(
        this.appCtx.user$,
      ),
      switchMap(([{ columns }, info]) => {

        const cols = getColumns(columns, allItemColumns, this.transloco);

        return this.saleService.downloadSaleDetail({
          ...request,
          is_include_gc: info.is_include_gc,
          meta: {
            file_name: meta.file_name,
            sheets: [
              {
                tabName: this.transloco.translate('sale_detail_summary.file_name'),
                title: this.transloco.translate('sale_detail_summary'),
                cols: [
                  { header: this.transloco.translate('sale_no'), name: '_sale_no', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('customer'), name: '_customer_name', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('sale_date'), name: '_sale_date', type: TABLE_DATA_TYPES.DATETIME },
                  { header: this.transloco.translate('customer_code'), name: '_customer_code', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('net'), name: '_net', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('tips'), name: '_tips', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('discount'), name: '_discount', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('total'), name: '_total', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('coupon'), name: '_discount_coupon', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('paid'), name: '_paid', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('reward_discount'), name: '_discount_reward', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('to_pay'), name: '_to_pay', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('tax'), name: '_tax', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: this.transloco.translate('notes'), name: '_notes', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('surcharge'), name: '_surcharge', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: '', name: '', type: TABLE_DATA_TYPES.TEXT },
                  { header: this.transloco.translate('revenue'), name: '_revenue', type: TABLE_DATA_TYPES.CURRENCY },
                  { header: '', name: '', type: TABLE_DATA_TYPES.TEXT },
                ]
              },
              {
                tabName: meta.file_name,
                title: meta.title,
                cols,
                selector: '_items'
              },
              {
                tabName:  this.transloco.translate('payment_detail.file_name'),
                title: this.transloco.translate('payment_detail'),
                cols: allPaymentColumns.map(i =>
                  ({ header: this.transloco.translate(i.title), name: i.key, type: i.dataType })
                ),
                selector: '_payments'
              }
            ]
          }
        })
      }),
      takeUntil(this.destroyed$),
      finalize(() => this.isExporting = false)
    ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }
}
