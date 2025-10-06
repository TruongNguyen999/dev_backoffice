import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import {
  ICellContext,
  ITableColumn,
  ITreeNodeData,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { ReportSalesService } from '@bo/shared/services/report-sales.service';
import { getColumns } from '@bo/shared/utils/column-table';
import { stringToArrayOrNull } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import {
  finalize,
  first,
  switchMap,
  takeUntil,
  withLatestFrom,
} from 'rxjs/operators';

const allColumns: ITableColumn[] = [
  {
    title: 'sale_date',
    key: '_sale_date',
    dataType: TABLE_DATA_TYPES.DATETIME, // TODO
    defaultShow: true,
    locked: true,
  },
  {
    title: 'sites',
    key: '_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'site_group',
    key: '_site_group_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'customer_name',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'customer_phone',
    key: '_customer_phone',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'product_name',
    key: '_product_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'code',
    key: '_product_code',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'variant',
    key: '_product_variant',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'barcode',
    key: '_product_barcode',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'order_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'quantity',
    key: '_quantity',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true,
  },
  {
    title: 'price',
    key: '_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'net',
    key: '_net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'discount',
    key: '_discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'reward_discount',
    key: '_discount_reward',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'coupon',
    key: '_discount_coupon',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'tax',
    key: '_tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'surcharge',
    key: '_surcharge',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'revenue',
    key: '_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
];
enum OverallSaleType {
  Product = 'product',
  Service = 'service',
  Package = 'package',
  OptionGroup = 'option_group',
  Giftcard = 'giftcard',
  Voucher = 'voucher',
  Topup = 'topup',
}

export const HEADER_TITLES = {
  [OverallSaleType.Product]: 'sale_report_by_product_detail',
  [OverallSaleType.Service]: 'sale_report_by_service_detail',
  [OverallSaleType.Package]: 'sale_report_by_package_detail',
  [OverallSaleType.OptionGroup]: 'sale_report_by_option_group_detail',
  [OverallSaleType.Giftcard]: 'sale_report_by_giftcard_detail',
  [OverallSaleType.Voucher]: 'sale_report_by_voucher_detail',
  [OverallSaleType.Topup]: 'sale_report_by_topup_detail',
};

@Component({
  selector: 'be-sales-by-product',
  templateUrl: './sales-by-product.component.html',
  styleUrls: ['./sales-by-product.component.scss'],
})
export class SalesByProductComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, OnDestroy {
  readonly reportId = 'sales_by_product';
  columns = allColumns;
  rows: ITreeNodeData[] = [];
  rowTotal: ITreeNodeData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;
  SaleDetailUrl = SaleDetailUrl;
  @ViewChild('saleNoTmp', { static: true }) saleNoTmp: TemplateRef<
    ICellContext
  >;

  private destroyed$ = new Subject<void>();
  page = 1;
  pageSize = 10;

  constructor(
    location: Location,
    private reportSalesService: ReportSalesService,
    private saleService: SaleService,
    router: Router,
    activatedRoute: ActivatedRoute,
    private appCtx: AppContext,
    private empService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
  ) {
    super(router, activatedRoute, location);
  }
  checkHeaderTitleByType(pageTitle) {
    this.header.title = HEADER_TITLES[pageTitle];
  }
  brOnInit() {
    this.columns = this.columns.map(col => {
      if (col.key === '_sale_no') {
        return {
          ...col,
          templateRef: this.saleNoTmp,
        };
      }
      return {
        ...col,
      };
    });
  }

  brAfterParseLocation(args: IRouterState): void {
    this.checkHeaderTitleByType(args.paramMap.get('type'));
    const page = +args.queryParamMap.get('page') || 1;
    this.fetchData(page);
  }

  fetchData(page = 1): void {
    this.isLoading = true;
    this.appCtx.user$
      .pipe(
        first(),
        switchMap(userInfo =>
          this.saleService.retrieveSaleReportByProduct({
            ...this.buildOverallSaleByProduct(),
            page: page,
            size: this.pageSize,
            is_include_gc: userInfo.is_include_gc,
          }),
        ),
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(res => {
        this.rows = res.rows;
        this.rowTotal = res.meta.agg;
        this.numberOfRows = res.meta.agg._no_of_rows;
        this.page = page;
      });
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  goToPage(page = 1) {
    this.updateCurrentLocation({
      queryParams: {
        ...this.getCurrentQueries(),
        page,
      },
    });
  }

  buildOverallSaleByProduct() {
    const { paramMap } = this.routerState;
    const id = paramMap.get('id');
    const site_id = paramMap.get('site_id');
    const type = paramMap.get('type');
    let { from, to, from_time, to_time, sites } = this.getCurrentQueries();

    sites = stringToArrayOrNull(sites);
    from = +from || null;
    to = +to || null;
    from_time = +from_time || null;
    to_time = +to_time || null;

    return {
      sites,
      from,
      to,
      site_id,
      product_id: id,
      from_time,
      to_time,
      type,
    };
  }

  private getColumns() {
    return this.appCtx.employeeId$.pipe(
      switchMap(employeeId =>
        this.empService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId,
        ),
      ),
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildOverallSaleByProduct(),
      page: 1,
      size: 100000,
    };
    const meta = {
      title: this.transloco.translate('sales-by-product'),
      file_name: this.transloco.translate('sales-by-product.filename'),
      sheet_name: this.transloco.translate('sales-by-product.filename'),
    };

    this.getColumns()
      .pipe(
        withLatestFrom(this.appCtx.user$),
        switchMap(([{ columns }, info]) => {
          const cols = getColumns(columns, allColumns, this.transloco);

          return this.saleService.downloadSaleReportByProduct({
            ...request,
            is_include_gc: info.is_include_gc,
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
        takeUntil(this.destroyed$),
        finalize(() => (this.isExporting = false)),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }
}
