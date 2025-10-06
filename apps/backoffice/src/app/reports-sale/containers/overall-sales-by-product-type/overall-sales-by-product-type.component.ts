import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IOverallSaleReportBody } from '@bepos/models-v1';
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
import { IQueries } from '@bo/shared/services/report-sales.service';
import { TranslocoService } from '@ngneat/transloco';
import {
  addMinutes,
  differenceInMinutes,
  endOfDay,
  startOfDay,
  startOfToday,
} from 'date-fns';
import { Observable, Subject } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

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
  selector: 'be-overall-sales-by-product-type',
  templateUrl: './overall-sales-by-product-type.component.html',
  styleUrls: ['./overall-sales-by-product-type.component.scss'],
})
export class OverallSalesByProductTypeComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse,
    IOverallSaleReportBody
  >
  implements OnInit {
  @ViewChild('soldQtyTmpl', { static: true }) soldQtyTmpl: TemplateRef<
    ICellContext
  >;
  @ViewChild('returnQtyTmpl', { static: true }) returnQtyTmpl: TemplateRef<
    ICellContext
  >;
  @ViewChild('translateTypeTmpl', { static: true })
  translateTypeTmpl: TemplateRef<ICellContext>;

  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.OVERALL_SALES_BY_PRODUCT_TYPE;
  defaultState: SearchCriteria = new SearchCriteria();

  saleQueries: IOverallSaleReportBody;

  filterForm: FormGroup;

  get timeRange(): FormControl {
    return this.filterForm.get('timeRange') as FormControl;
  }

  get pageFormControl(): FormControl {
    return this.filterForm.get('page') as FormControl;
  }

  destroyed$ = new Subject<void>();
  isOptimisticUpdate = false;

  constructor(
    private fb: FormBuilder,
    private saleService: SaleService,
    private empService: EmployeeService,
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
    this.header.title = 'sales_by_product_type';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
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
      page: this.state.page,
    });
    this.allColumns = this.getAllColumns();
  }

  search(request): Observable<any> {
    return this.saleService.retrieveOverallSaleByProductTypeReport(request);
  }

  searchParams(): IOverallSaleReportBody {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      to_time: this.state.toTime,
      from_time: this.state.fromTime,
    };
  }

  buildState() {
    const { dateRange, sites, page, timeRange } = this.filterForm.value;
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
    };
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  goToPage(page = 1) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
    this.saleQueries = this.searchParams();
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportExcel(
    request: IOverallSaleReportBody & IExportParams,
  ): Observable<Blob> {
    return this.saleService.downloadOverallSaleByProductTypeReport(
      request as any,
    );
  }

  transformExportCols(cols: IExportCol[]): any {
    return cols.map(col => {
      if (col.name === '_type') {
        return {
          ...col,
          dictionary: [
            {
              name: 'giftcard',
              value: this.transloco.translate('product_type.giftcard'),
            },
            {
              name: 'modifier',
              value: this.transloco.translate('product_type.modifier'),
            },
            {
              name: 'option_group',
              value: this.transloco.translate('product_type.option_group'),
            },
            {
              name: 'package',
              value: this.transloco.translate('product_type.package'),
            },
            {
              name: 'product',
              value: this.transloco.translate('product_type.product'),
            },
            {
              name: 'reward',
              value: this.transloco.translate('product_type.reward'),
            },
            {
              name: 'service',
              value: this.transloco.translate('product_type.service'),
            },
            {
              name: 'topup',
              value: this.transloco.translate('product_type.topup'),
            },
            {
              name: 'voucher',
              value: this.transloco.translate('product_type.voucher'),
            },
          ],
        };
      }
      return col;
    });
  }

  exportMetadata() {
    const cols = this.allColumns.map(col => {
      return {
        header: col.title,
        name: col.key,
        type: col.dataType,
      };
    });

    return {
      fileName: this.transloco.translate('sales_by_product_type.filename'),
      sheets: [
        {
          title: this.transloco.translate('sales_by_product_type'),
          sheetName: this.transloco.translate('sales_by_product_type.filename'),
          cols: cols as IExportCol[],
        },
      ],
    };
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'type',
        key: '_type',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.translateTypeTmpl,
        defaultShow: true,
      },
      {
        title: 'sold_qty',
        key: '_quantity',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.soldQtyTmpl,
        align: 'right',
      },
      {
        title: 'refunded_qty',
        key: '_refund_quantity',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.returnQtyTmpl,
        align: 'right',
      },
      {
        title: 'total',
        key: '_total',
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
        title: 'discount_amount',
        key: '_discount',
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
        title: 'reward_discount',
        key: '_discount_reward',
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
        title: 'tax',
        key: '_tax',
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
  }
}
