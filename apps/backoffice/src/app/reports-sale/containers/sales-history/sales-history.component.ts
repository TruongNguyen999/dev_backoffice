import { Location } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ISaleHistoryReportBody } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import {
  ICellContext,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import {
  BaseReportComponent,
  IExportCol,
  IExportParams,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import {
  addMinutes,
  differenceInMinutes,
  endOfDay,
  format,
  startOfDay,
  startOfToday,
} from 'date-fns';
import { groupBy } from 'lodash-es';
import { Observable, Subject } from 'rxjs';
import { saveAs } from 'file-saver';

const allColumns: ITableColumn[] = [
  {
    title: 'sale_date',
    key: 'sale_date',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true,
  },
  {
    title: 'sale_time',
    key: 'sale_time',
    propName: 'sale_date',
    dataType: TABLE_DATA_TYPES.TIME,
    defaultShow: true,
  },
  {
    title: 'sale_no',
    key: 'sale_no',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'site_group',
    key: 'site_group_name',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'site',
    key: 'site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'customer',
    key: 'customer_name',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'customer_phone',
    key: 'customer_phone',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'cashier',
    key: 'employee_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true,
  },
  {
    title: 'sold_qty',
    key: 'sold_quantity',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
  {
    title: 'refunded_qty',
    key: 'returned_quantity',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
  {
    title: 'net',
    key: 'net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'discount',
    key: 'discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'surcharge',
    key: 'surcharge',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'tax',
    key: 'tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'total',
    key: 'total',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right',
  },
  {
    title: 'paid',
    key: 'paid',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right',
  },
  {
    title: 'paid_by_giftcard',
    key: 'paid_by_giftcard',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'paid_by_voucher',
    key: 'paid_by_voucher',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
  },
  {
    title: 'to_pay',
    key: 'to_pay',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right',
  },
  {
    title: 'revenue',
    key: 'revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true,
    align: 'right',
  },
  {
    title: 'notes',
    key: 'notes',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'status',
    key: 'status',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'number_of_guests',
    key: 'number_of_guests',
    dataType: TABLE_DATA_TYPES.NUMBER,
  },
  {
    title: 'seating_time',
    key: 'seating_time',
    dataType: TABLE_DATA_TYPES.DURATION,
  },
  {
    title: 'order.types',
    key: 'order_type',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
];

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-test',
  })
  searchText: string;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  employees: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  customers: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  status: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  adjustments: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'order-types',
  })
  orderTypes: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sources: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'source-types',
  })
  sourceTypes: string[] = null;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'from-time',
  })
  fromTime?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'to-time',
  })
  toTime?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-sales-history',
  templateUrl: './sales-history.component.html',
  styleUrls: ['./sales-history.component.scss'],
})
export class SalesHistoryComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse,
    ISaleHistoryReportBody
  >
  implements OnInit {
  readonly reportId = REPORT_IDS.SALES_HISTORY;
  columns = [...allColumns];
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  SaleDetailUrl = SaleDetailUrl;
  defaultState: SearchCriteria = new SearchCriteria();

  @ViewChild('renderCellSaleDate', { static: true })
  renderCellSaleDate: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleTime', { static: true })
  renderCellSaleTime: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleNo', { static: true })
  renderCellSaleNo: TemplateRef<ICellContext>;
  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderOrderType', { static: true })
  renderOrderType: TemplateRef<ICellContext>;

  filterForm: FormGroup;

  get searchText(): FormControl {
    return this.filterForm.get('searchText') as FormControl;
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get customers(): FormControl {
    return this.filterForm.get('customers') as FormControl;
  }

  get employees(): FormControl {
    return this.filterForm.get('employees') as FormControl;
  }

  get status(): FormControl {
    return this.filterForm.get('status') as FormControl;
  }

  get orderTypes(): FormControl {
    return this.filterForm.get('orderTypes') as FormControl;
  }

  get adjustments(): FormControl {
    return this.filterForm.get('adjustments') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  get timeRange(): FormControl {
    return this.filterForm.get('timeRange') as FormControl;
  }

  get page(): FormControl {
    return this.filterForm.get('page') as FormControl;
  }

  private destroyed$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private location: Location,
    private saleService: SaleService,
    private header: HeaderService,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'sales-history';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      sites: [this.state.sites],
      customers: [this.state.customers],
      employees: [this.state.employees],
      status: [this.state.status],
      adjustments: [this.state.adjustments],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      timeRange:
        this.state.fromTime && this.state.toTime
          ? [
              [
                addMinutes(startOfToday(), this.state.fromTime),
                addMinutes(startOfToday(), this.state.toTime),
              ],
            ]
          : null,
      orderTypes: [this.state.orderTypes],
      page: this.state.page,
      sources: [this.state.sources],
      sourceTypes: [this.state.sourceTypes],
    });

    this.columns = this.columns.map(col => {
      if (col.key === 'sale_time') {
        return {
          ...col,
          templateRef: this.renderCellSaleTime,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
        };
      } else if (col.key === 'sale_date') {
        return {
          ...col,
          templateRef: this.renderCellSaleDate,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
        };
      } else if (col.key === 'sale_no') {
        return {
          ...col,
          templateRef: this.renderCellSaleNo,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
        };
      } else if (col.key === 'status') {
        return {
          ...col,
          templateRef: this.renderCellStatus,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
        };
      } else if (col.key === 'order_type') {
        return {
          ...col,
          templateRef: this.renderOrderType,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
        };
      }
      return {
        ...col,
      };
    });
  }

  search(request): Observable<any> {
    return this.saleService.retrieveSaleHistoryReport(request);
  }

  transformSearchResponse(response): any {
    const rowsData = response.rows.map(row => {
      return {
        ...row,
        saleDate: format(+(row.sale_date || 0), 'yyyy-MM-dd'),
      };
    });

    const grouped = groupBy(rowsData, 'saleDate');
    const rows = Object.entries(grouped || {}).map(([key, value]) => {
      const sale_date = new Date(key);
      return {
        sale_date,
        key: key,
        __is_parent__: true,
        children: value.map(v => {
          const { saleDate, ...row } = v;
          return row;
        }),
      };
    });

    return { ...response, rows };
  }

  searchParams(): ISaleHistoryReportBody {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      adjustments: this.state.adjustments,
      customers: this.state.customers,
      employees: this.state.employees,
      from_time: this.state.fromTime,
      order_types: this.state.orderTypes,
      search_text: this.state.searchText,
      status: this.state.status,
      to_time: this.state.toTime,
      sources: this.state.sources,
      source_types: this.state.sourceTypes,
    };
  }

  buildState() {
    const {
      dateRange,
      sites,
      page,
      searchText,
      timeRange,
      adjustments,
      customers,
      employees,
      status,
      orderTypes,
      sources,
      sourceTypes,
    } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    let timeRangeSelected: { fromTime?: number; toTime?: number };
    if (timeRange && Array.isArray(timeRange) && timeRange.length === 2) {
      const [fromTime, toTime] = timeRange;
      timeRangeSelected = {
        fromTime: fromTime
          ? differenceInMinutes(fromTime, startOfDay(fromTime))
          : 0,
        toTime: toTime ? differenceInMinutes(toTime, startOfDay(toTime)) : 1440,
      };
    } else {
      timeRangeSelected = {};
    }

    return {
      sites,
      ...dateRangeSelected,
      ...timeRangeSelected,
      page,
      searchText,
      adjustments,
      customers,
      employees,
      status,
      orderTypes,
      sourceTypes,
      sources,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort(params) {}

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  onExportSaleHistoryDetail() {
    const cols = [
      {
        header: this.transloco.translate('sale_date'),
        name: 'sale_date',
        type: TABLE_DATA_TYPES.DATE,
      },
      {
        header: this.transloco.translate('sale_time'),
        name: 'sale_date',
        propName: 'sale_date',
        type: TABLE_DATA_TYPES.TIME,
      },
      {
        header: this.transloco.translate('sale_no'),
        name: 'sale_no',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('site_group'),
        name: 'site_group_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('site'),
        name: 'site_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('cashier'),
        name: 'cashier',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('employee'),
        name: 'employee_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('customer'),
        name: 'customer_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('customer_phone'),
        name: 'customer_phone',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('product_code'),
        name: 'product_code',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('product_name'),
        name: 'product_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('variant'),
        name: 'product_variant',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('unit'),
        name: 'unit_name',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('category'),
        name: 'category_names',
        type: TABLE_DATA_TYPES.TEXT,
      },
      {
        header: this.transloco.translate('quantity'),
        name: 'quantity',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('refunded_qty'),
        name: 'refunded_quantity',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('price'),
        name: 'price',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('discount'),
        name: 'discount',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('discount_reward'),
        name: 'discount_reward',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('discount_coupon'),
        name: 'discount_coupon',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('surcharge'),
        name: 'surcharge',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('tax'),
        name: 'tax',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('net'),
        name: 'net',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('revenue'),
        name: 'revenue',
        type: TABLE_DATA_TYPES.NUMBER,
      },
      {
        header: this.transloco.translate('notes'),
        name: 'notes',
        type: TABLE_DATA_TYPES.TEXT,
      },
    ];

    const request = {
      ...this.searchParams(),
      size: 100_000,
      page: 1,
      meta: {
        file_name: this.transloco.translate('sales-history-details.filename'),
        sheets: [
          {
            title: this.transloco.translate('sales-history-details'),
            tabName: this.transloco.translate('sales-history-details.filename'),
            cols: cols,
          },
        ],
      },
    };

    this.saleService
      .downloadSaleHistoryDetailsReport(request)
      .subscribe(blob => saveAs(blob, `${request.meta.file_name}.xlsx`));
  }

  exportExcel(
    request: ISaleHistoryReportBody & IExportParams,
  ): Observable<Blob> {
    return this.saleService.downloadSaleHistoryReport(request as any);
  }

  transformExportCols(cols: IExportCol[]): any {
    return cols.map(col => {
      if (col.name === 'sale_time') {
        return {
          ...col,
          name: 'sale_date',
        };
      }
      return col;
    });
  }

  exportMetadata() {
    const cols = allColumns.map(col => {
      return {
        header: col.title,
        name: col.key,
        type: col.dataType,
      };
    });

    return {
      fileName: this.transloco.translate('sales-history.filename'),
      sheets: [
        {
          title: this.transloco.translate('sales-history'),
          sheetName: this.transloco.translate('sales-history.filename'),
          cols: cols as IExportCol[],
        },
      ],
    };
  }
}
