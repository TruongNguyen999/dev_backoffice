import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IVoidedSaleReportBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import {
  arrayToStringOrNull,
  binaryValueToBoolOrNull,
  stringToArrayOrNull,
  stringToNumber
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-voided-sales',
  templateUrl: './voided-sales.component.html',
  styleUrls: ['./voided-sales.component.scss']
})
export class VoidedSalesComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  allColumns: ITableColumn[] = [
    {
      title: 'sale_no',
      key: '_sale_no',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true
    },
    {
      title: 'sale_date',
      key: '_sale_date',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true
    },
    {
      title: 'customer',
      key: '_customer_name',
      dataType: TABLE_DATA_TYPES.TEXT,
    },
    {
      title: 'customer_phone',
      key: '_customer_phone',
      dataType: TABLE_DATA_TYPES.TEXT,
    },
    {
      title: 'cashier',
      key: '_employee_name',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'site_group',
      key: '_site_group_name',
      dataType: TABLE_DATA_TYPES.TEXT,
    },
    {
      title: 'location',
      key: '_site_name',
      dataType: TABLE_DATA_TYPES.TEXT,
    },
    {
      title: 'voided_site_name',
      key: '_voided_at_site_name',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true
    },
    {
      title: 'voided_at',
      key: '_voided_at',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true
    },
    {
      title: 'sold_qty',
      key: '_sold_quantity',
      dataType: TABLE_DATA_TYPES.NUMBER
    },
    {
      title: 'refunded_qty',
      key: '_returned_quantity',
      dataType: TABLE_DATA_TYPES.NUMBER
    },
    {
      title: 'net',
      key: '_net',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'discount',
      key: '_discount',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'coupon',
      key: '_discount_coupon',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'reward_discount',
      key: '_discount_reward',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'surcharge',
      key: '_surcharge',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'tax',
      key: '_tax',
      dataType: TABLE_DATA_TYPES.CURRENCY
    },
    {
      title: 'paid',
      key: '_paid',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true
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
      title: 'to_pay',
      key: '_to_pay',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true
    },
    {
      title: 'total',
      key: '_total',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true
    },
    {
      title: 'revenue',
      key: '_revenue',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true
    },
    {
      title: 'notes',
      key: '_notes',
      dataType: TABLE_DATA_TYPES.TEXT
    }, {
      title: 'voided_reason',
      key: '_voided_reason',
      dataType: TABLE_DATA_TYPES.TEXT
    }, {
      title: 'is_return_item',
      key: '_voided_return_item',
      dataType: TABLE_DATA_TYPES.TEMPLATE
    }
  ];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.VOIDED_SALES;
  SaleDetailUrl = SaleDetailUrl;
  @ViewChild('saleNoTmp', {static: true}) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('voidReturnItemTmp', {static: true}) voidReturnItemTmp: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  get siteGroup(): FormControl {
    return this.filterForm.get('siteGroup') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }
  get isReturn(): FormControl {
    return this.filterForm.get('isReturn') as FormControl;
  }

  destroyed$ = new Subject<void>();
  page = 1;
  pageSize = 10;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private saleService: SaleService,
    private transloco: TranslocoService,
    private employeeService: EmployeeService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'voided_sales';
    this.filterForm = this.fb.group({
      siteGroup: '',
      dateRange: [[new Date(), new Date()]],
      isReturn: false
    });

    this.allColumns = this.allColumns.map(col => {
      if (col.key === '_sale_no') {
        return {
          ...col,
          templateRef: this.saleNoTmp
        };
      } else if (col.key === '_voided_return_item') {
        return {
          ...col,
          templateRef: this.voidReturnItemTmp
        };
      }
      return {
        ...col
      };
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query).length <= 0) {
      return;
    }

    const { sites, is_return_item } = query;
    let { from, to, page = 1 } = query;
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
      siteGroup: stringToArrayOrNull(sites),
      dateRange,
      isReturn: binaryValueToBoolOrNull(is_return_item)
    };
    this.filterForm.patchValue(pendingValue);

    // this form is valid, submit form
    const body = this.buildVoidedSaleRequest(pendingValue);
    body.page = page;
    this.getReport(body, page);

  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  brOnSameNavigation(): void {
    const body = this.buildVoidedSaleRequest();
    this.getReport(body, this.page);
  }

  gotoPage(page = 1) {
    const body = this.buildVoidedSaleRequest();
    this.updateLocationAndState({
      ...body,
      page
    });
  }

  onSubmit() {
    this.gotoPage(1);
  }

  private updateLocationAndState(body: IVoidedSaleReportBody) {
    const { sites, is_return_item } = body;
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'is_return_item', 'page'],
      {
        includeNullOrUndefined: true,
        convertUndefinedToNull: true
      }
    );
    query.sites = arrayToStringOrNull(sites);

    query.is_return_item = is_return_item == null ? null : (is_return_item ? 1 : 0);

    this.updateCurrentLocation({
      queryParams: query
    });
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.saleService
      .retrieveVoidedSaleReport<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal._no_of_rows;
        }
        this.page = page;
      });
  }

  buildVoidedSaleRequest(formValue?: any): IVoidedSaleReportBody {
    const value = formValue || this.filterForm.value;
    const { siteGroup, dateRange, isReturn } = value;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1])
      };
    } else {
      dateRangeSelected = {};
    }

    return {
      ...dateRangeSelected,
      sites: siteGroup,
      is_return_item: isReturn
    } as IVoidedSaleReportBody;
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
      ...this.buildVoidedSaleRequest(),
      page: 1,
      size: 100000
    };
    const meta = {
      title: this.transloco.translate('voided-sales'),
      file_name: this.transloco.translate('voided-sales.filename'),
      sheet_name: this.transloco.translate('voided-sale.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.saleService.downloadVoidedSaleReport({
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
}
