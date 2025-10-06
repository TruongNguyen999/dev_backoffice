import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, IRouterState } from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, ITableColumn, ITreeNodeData, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { IQueries, ReportSalesService } from '@bo/shared/services/report-sales.service';
import { getColumns } from '@bo/shared/utils/column-table';
import { stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, first, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';

const allColumns: ITableColumn[] = [
  {
    title: 'code',
    key: '_product_code',
    dataType: TABLE_DATA_TYPES.TEXT, // TODO
    defaultShow: true,
    locked: true
  },
  {
    title: 'product_name',
    key: '_product_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'variant',
    key: '_product_variant',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'barcode',
    key: '_product_barcode',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'price',
    key: '_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'quantity',
    key: '_quantity',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'net',
    key: '_net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'discount',
    key: '_discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'reward_discount',
    key: '_discount_reward',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'coupon',
    key: '_discount_coupon',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'tax',
    key: '_tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'surcharge',
    key: '_surcharge',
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
export enum OverallSaleType {
  Product = 'product',
  Service = 'service',
  Package = 'package',
  OptionGroup = 'option_group',
  Giftcard = 'giftcard',
  Voucher = 'voucher',
  Topup = 'topup'
}

export const HEADER_TITLES = {
  [OverallSaleType.Product]: 'sale_report_by_product',
  [OverallSaleType.Service]: 'sale_report_by_service',
  [OverallSaleType.Package]: 'sale_report_by_package',
  [OverallSaleType.OptionGroup]: 'sale_report_by_option_group',
  [OverallSaleType.Giftcard]: 'sale_report_by_giftcard',
  [OverallSaleType.Voucher]: 'sale_report_by_voucher',
  [OverallSaleType.Topup]: 'sale_report_by_topup',
}

@Component({
  selector: 'be-overall-sales-by-type',
  templateUrl: './overall-sales-by-type.component.html',
  styleUrls: ['./overall-sales-by-type.component.scss']
})
export class OverallSalesByTypeComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, OnDestroy {
  readonly reportId = 'overall_sales_by_type';
  columns = allColumns;
  rows: ITreeNodeData[] = [];
  rowTotal: ITreeNodeData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;
  site_id = '';
  report_type = '';

  saleQueries: IQueries;

  @ViewChild('renderCellProductName', { static: true })
  renderCellProductName: TemplateRef<ICellContext>;
  @ViewChild('renderCellProductNameByProductType', { static: true})
  renderCellProductNameByProductType: TemplateRef<ICellContext>;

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

  checkHeaderTitleByType(pageType) {
    this.header.title = HEADER_TITLES[pageType];
  }

  brOnInit() {
    this.columns = this.columns.map(col => {
      if (col.key === '_product_name') {
        return {
          ...col,
          templateRef: this.site_id ? this.renderCellProductName : this.renderCellProductNameByProductType
        };
      }

      return {
        ...col
      };
    });
  }

  brAfterParseLocation({ paramMap, queryParamMap }: IRouterState): void {
    const page = +queryParamMap.get('page') || 1;
    this.saleQueries = this.buildSaleQuery();
    this.site_id = paramMap.get('site_id');
    this.report_type = paramMap.get('type');
    this.checkHeaderTitleByType(this.report_type);
    this.fetchData(page);
  }

  fetchData(page = 1): void {
    this.isLoading = true;
    this.appCtx.user$
      .pipe(
        first(),
        switchMap(userInfo =>
          this.saleService.retrieveOverallSaleReportByType({
            ...this.buildOverallSaleByType(),
            page,
            size: this.pageSize,
            is_include_gc: userInfo.is_include_gc
          })
        ),
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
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
        page
      }
    });
  }

  buildOverallSaleByType() {
    const snapshot = this.activatedRoute.snapshot;
    const site_id = snapshot.paramMap.get('site_id');
    const type = snapshot.paramMap.get('type');
    let { from, to, from_time, to_time, sites } = this.getCurrentQueries();
    sites = stringToArrayOrNull(sites);
    from = stringToNumber(from, null);
    to = stringToNumber(to, null);
    from_time = stringToNumber(from_time, null);
    to_time = stringToNumber(to_time, null);
    return {
      sites,
      from,
      to,
      site_id,
      type,
      from_time,
      to_time
    };
  }

  private getColumns() {
    return this.appCtx.employeeId$.pipe(
      switchMap(employeeId =>
        this.empService.getColumnSettingsForReportOneTime(
          employeeId,
          this.reportId
        )
      )
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildOverallSaleByType(),
      page: 1,
      size: 100000
    };
    const meta = {
      title: this.transloco.translate('sales_by_location'),
      file_name: this.transloco.translate('sales_by_location.filename'),
      sheet_name: this.transloco.translate('sales_by_location.filename'),
    };

    this.getColumns()
      .pipe(
        withLatestFrom(this.appCtx.user$),
        switchMap(([{ columns }, info]) => {
          const cols = getColumns(columns, allColumns, this.transloco);

          return this.saleService.downloadOverallSaleReportByType({
            ...request,
            is_include_gc: info.is_include_gc,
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

  private buildSaleQuery() {
    return this.getCurrentQueries(['from', 'to', 'from_time', 'to_time', 'sites']);
  }
}
