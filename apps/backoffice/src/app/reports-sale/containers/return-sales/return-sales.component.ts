import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, IRouterState } from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { ReportSalesService } from '@bo/shared/services/report-sales.service';
import { getColumns } from '@bo/shared/utils/column-table';
import { stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-return-sales',
  templateUrl: './return-sales.component.html',
  styleUrls: ['./return-sales.component.scss']
})
export class ReturnSalesComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, OnDestroy {
  readonly reportId = REPORT_IDS.RETURNED_SALES;
  allColumns: ITableColumn[] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;
  pageSize = 10;
  SaleDetailUrl = SaleDetailUrl;

  @ViewChild('saleNoTmp', {static: true}) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('customerTmp', {static: true}) customerTmp: TemplateRef<ICellContext>;

  private destroyed$ = new Subject<void>();
  page = 1;

  constructor(
    private appContext: AppContext,
    private saleService: SaleService,
    private employeeService: EmployeeService,
    private reportSalesService: ReportSalesService,
    private transloco: TranslocoService,
    private header: HeaderService,
    router: Router,
    activatedRoute: ActivatedRoute,
    location: Location
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'list_of_return_item';
    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation(args: IRouterState): void {
    this.getData();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private getData(page = 1) {
    this.isLoading = true;
    const body = {
      page,
      ...this.buildReturnedSalesRequest(),
      size: this.pageSize
    };
    this.saleService.retrieveReturnedSaleReport<IRowData>(body).pipe(
      finalize(() => this.isLoading = false),
      takeUntil(this.destroyed$)
    ).subscribe(({ rows, meta }) => {
      this.rows = rows;
      this.rowTotal = meta.agg;
      this.numberOfRows = meta.agg._no_of_rows;
      this.page = page;
    });
  }

  fetchData(page = 1) {
    const query = this.mergeQuery({ page });
    this.updateCurrentLocation({
      queryParams: query
    });
  }

  buildReturnedSalesRequest() {
    const { query, paramMap } = this.routerState;
    const site_id = paramMap.get('site_id');
    const type = paramMap.get('type');
    let { from, to, from_time, to_time, page = 1, sites } = query;

    sites = stringToArrayOrNull(sites);
    from = stringToNumber(from);
    to = stringToNumber(to);
    from_time = stringToNumber(from_time) || 0;
    to_time = stringToNumber(to_time) || 1440;
    page = stringToNumber(page);

    return {
      sites,
      types: type ? [type] : null,
      from,
      to,
      from_time,
      to_time,
      site_id,
      page
    };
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
      ...this.buildReturnedSalesRequest(),
      page: 1,
      size: 100000
    };
    const meta = {
      title: this.transloco.translate('returned-sales'),
      file_name: this.transloco.translate('returned-sales.filename'),
      sheet_name: this.transloco.translate('returned-sales.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);

          return this.saleService.downloadReturnedSaleReport({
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
        finalize(() => this.isExporting = false)
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'sale_date',
        key: '_sale_date',
        dataType: TABLE_DATA_TYPES.DATETIME, // TODO
        defaultShow: true,
        locked: true
      },
      {
        title: 'customer_name',
        key: '_customer_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.customerTmp
      },
      {
        title: 'customer_phone',
        key: '_customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'product_name',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'code',
        key: '_product_code',
        dataType: TABLE_DATA_TYPES.TEXT,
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
        title: 'order_no',
        key: '_sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.saleNoTmp
      },
      {
        title: 'quantity',
        key: '_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'price',
        key: '_price',
        dataType: TABLE_DATA_TYPES.CURRENCY,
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
      }
    ]
  }
}
