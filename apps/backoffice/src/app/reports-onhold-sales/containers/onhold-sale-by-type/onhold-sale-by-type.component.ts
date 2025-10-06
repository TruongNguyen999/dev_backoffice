import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IOnHoldSalesByTypeReportBody, OnHoldType } from '@bepos/models-v1';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, IRouterState } from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, ITableColumn, ITreeNodeData, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { format } from 'date-fns';
import { saveAs } from 'file-saver';
import { groupBy } from 'lodash-es';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

const AllCols: ITableColumn[] = [
  {
    key: '_sale_no',
    title: 'order_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    locked: true
  },
  {
    key: '_sale_date',
    title: 'sale_date',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true,
    align: 'center'
  },
  {
    key: '_sale_time',
    title: 'sale_time',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
    propName: '_sale_date',
    align: 'center'
  },
  {
    key: '_customer_code',
    title: 'customer_code',
    dataType: TABLE_DATA_TYPES.TEXT
  },
  {
    key: '_customer_name',
    title: 'customer_name',
    dataType: TABLE_DATA_TYPES.TEXT
  },
  {
    key: '_customer_phone',
    title: 'customer_phone',
    dataType: TABLE_DATA_TYPES.TEXT
  },
  {
    key: '_employee_name',
    title: 'cashier',
    dataType: TABLE_DATA_TYPES.TEXT
  },
  {
    key: '_revenue',
    title: 'revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right'
  },
  {
    key: '_sold_quantity',
    title: 'sold_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true,
    align: 'right'
  },
  {
    key: '_returned_quantity',
    title: 'refunded_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true,
    align: 'right'
  },
  {
    key: '_net',
    title: 'net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right'
  },
  {
    key: '_discount',
    title: 'discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    key: '_surcharge',
    title: 'surcharge',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    key: '_tax',
    title: 'tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right'
  },
  {
    key: '_paid',
    title: 'paid',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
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
    key: '_to_pay',
    title: 'to_pay',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right'
  },
  {
    title: 'total',
    key: '_total',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    key: '_notes',
    title: 'notes',
    dataType: TABLE_DATA_TYPES.TEXT
  },
];
export const HEADER_TITLES = {
  [OnHoldType.Layby]: 'list_of_deposit_order',
  [OnHoldType.OnAccount]: 'list_of_on_account_order',
}
@Component({
  selector: 'be-onhold-sale-by-type',
  templateUrl: './onhold-sale-by-type.component.html',
  styleUrls: ['./onhold-sale-by-type.component.scss']
})
export class OnholdSaleByTypeComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, OnDestroy {
  onhold_type: OnHoldType;
  site_id: string;
  from: number | null;
  to: number | null;

  allColumns = AllCols;
  reportId = REPORT_IDS.ONHOLD_SALES_BY_TYPE;
  rows: ITreeNodeData[] = [];
  rowTotal: ITreeNodeData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;
  pageSize = 10;
  page = 1;

  destroyed$ = new Subject<void>();

  SaleDetailUrl = SaleDetailUrl;
  @ViewChild('saleNoTmp', { static: true }) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleTime', { static: true })
  renderCellSaleTime: TemplateRef<ICellContext>;

  constructor(
    private saleService: SaleService,
    private transloco: TranslocoService,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private header: HeaderService,
    location: Location,
    activatedRoute: ActivatedRoute,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  checkHeaderTitleByOnHoldType (pageTitle) {
    this.header.title = HEADER_TITLES[pageTitle];
  }

  brOnInit() {
    this.allColumns = this.allColumns.map(col => {
      if (col.key === '_sale_time') {
        return {
          ...col,
          templateRef: this.renderCellSaleTime
        };
      }
      if (col.key === '_sale_no') {
        return {
          ...col,
          templateRef: this.saleNoTmp
        };
      }
      return {
        ...col
      };
    });
  }

  brAfterParseLocation({ paramMap, query }: IRouterState): void {
    const onhold_type = paramMap.get('onhold_type') as OnHoldType;
    this.checkHeaderTitleByOnHoldType(onhold_type);
    const site_id = paramMap.get('site_id');
    const { from, to, page = 1 } = query;
    if (!(onhold_type && site_id)) {
      this.router.navigateByUrl('/reports/sale/onhold-sales');
      return;
    }
    this.onhold_type = onhold_type;
    this.site_id = site_id;
    this.from = stringToNumber(from);
    this.to = stringToNumber(to);

    this.getData(stringToNumber(page));
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onPageSizeChange($event: number) {}

  buildOnHoldSaleRequest(): IOnHoldSalesByTypeReportBody {
    return {
      onhold_type: this.onhold_type,
      site_id: this.site_id,
      from: this.from,
      to: this.to,
      size: this.pageSize
    };
  }

  gotoPage(page = 1) {
    const body = this.buildOnHoldSaleRequest();
    const query = this.mergeQuery(
      body,
      ['from', 'to'],
      {
        includeNullOrUndefined: true,
        convertUndefinedToNull: true
      }
    );
    this.updateCurrentLocation({
      queryParams: {
        ...query,
        page
      }
    });
  }

  private getData(page = 1) {
    this.isLoading = true;
    this.saleService
      .retrieveOnHoldSaleByTypeReport({
        ...this.buildOnHoldSaleRequest(),
        page
      })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe(({ rows, meta }) => {
        let rowsData = rows;
        rowsData = rowsData.map(row => {
          return {
            ...row,
            saleDate: format(+(row._sale_date || 0), 'yyyy-MM-dd')
          };
        });

        const grouped = groupBy(rowsData, 'saleDate');
        this.rows = Object.entries(grouped || {}).map(([key, value]) => {
          const _sale_date = new Date(key);
          return {
            _sale_date,
            key: key,
            __is_parent__: true,
            children: value.map(v => {
              const { saleDate, ...row } = v;
              return row;
            }),
          };
        });
        const total = meta.agg;
        if (total) {
          this.numberOfRows = +total['_no_of_rows'];
        } else {
          this.numberOfRows = this.rows.length;
        }

        this.rowTotal = this.numberOfRows ? total : null;
        this.page = page;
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
      ...this.buildOnHoldSaleRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title:
        this.transloco.translate('reports_onhold_sales') +
        '-' +
        this.transloco.translate(this.onhold_type),
      file_name:
        this.transloco.translate('reports_onhold_sales.filename') +
        '-' +
        this.onhold_type,
      sheet_name:
        this.transloco.translate('reports_onhold_sales.filename') +
        '-' +
        this.onhold_type
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);

          return this.saleService.downloadOnHoldSaleByTypeReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols: cols.map(col => {
                    if (col.name === '_sale_time') {
                      return {
                        header: col.header,
                        name: '_sale_date',
                        type: TABLE_DATA_TYPES.TIME
                      };
                    }
                    return { ...col };
                  })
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
}
