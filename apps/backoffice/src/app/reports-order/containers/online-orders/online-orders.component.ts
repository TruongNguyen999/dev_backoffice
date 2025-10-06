import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IOnlineOrder, IOrderItem } from '@bepos/models-v1';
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
import { getOptionLevel } from '@bo/reports-order/utils/order';
import { ICellContext, INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { deNormalizedObject } from '@bo/shared/utils/normalize';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { cloneDeep, get, sortBy } from 'lodash-es';
import { forkJoin, of, Subject } from 'rxjs';
import { finalize, switchMap, takeUntil, tap } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-online-orders',
  templateUrl: './online-orders.component.html',
  styleUrls: ['./online-orders.component.scss'],
})
export class OnlineOrdersComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {

  rows: INestedNodeData[] = [];
  numberOfRows = 0;
  pageSize = 10;
  rowTotal: IRowData;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'online-orders';

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();
  page = 1;
  parentColumns: ITableColumn[] = [];
  childrenColumns: ITableColumn[] = [];
  SaleDetailUrl = '/reports/sale/sales-by-location/sale-detail/';

  isVisible = false;
  isFetchingOrder = false;
  order$ = new Subject();
  product: IOrderItem | null = null;

  @ViewChild('saleNoTmp', { static: true }) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('productNameTmp', { static: true }) productNameTmp: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private saleService: SaleService,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  showModal({ orderId, productId }) {
    this.isVisible = true;
    this.isFetchingOrder = true;
    this.order$.next({ productId, orderId });
  }

  handleCancelModal() {
    this.isVisible = false;
    this.isFetchingOrder = false;
  }

  watchOrderStream() {
    this.order$.pipe(
      tap(() => this.product = null),
      switchMap(({ productId, orderId }) => {
        return forkJoin([
          this.saleService.getOrderDetail({ id: orderId }),
          of(productId),
        ]).pipe(finalize(() => this.isFetchingOrder = false));
      }),
    ).subscribe(([snapshot, productId]) => {
      const data = snapshot.data();
      const item = deNormalizedObject(data.items).find(i => i.product_id === productId);

      const optionsInArray = deNormalizedObject(cloneDeep(item.options));
      const optionsWithLevel = cloneDeep(optionsInArray || []).map(option => {
        const parentId = get(option, 'option_parent_id', null);
        const level = getOptionLevel(parentId, optionsInArray);
        return {
          ...option,
          level,
        };
      });

      const modifierInArray = deNormalizedObject(item.modifiers);

      item.options = sortBy(optionsWithLevel, ['id']);
      item.modifiers = modifierInArray;

      this.product = item;
    });
  }

  brOnInit() {
    this.header.title = 'online_orders.title';
    this.parentColumns = this.getParentColumns();
    this.childrenColumns = this.getChildrenColumns();
    this.watchOrderStream();
    this.filterForm = this.fb.group({
      search_text: null,
      products: null,
      sites: null,
      customer_groups: null,
      source: null,
      tags: null,
      handle_status: null,
      order_status: null,
      dateRange: [[startOfToday(), endOfToday()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { products, sites, customers, customer_groups, source, tags, handle_status, order_status, search_text } = query;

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
      dateRange,
      sites: stringToArrayOrNull(sites),
      products: stringToArrayOrNull(products),
      customers: stringToArrayOrNull(customers),
      customer_groups: stringToArrayOrNull(customer_groups),
      source: stringToArrayOrNull(source),
      tags: stringToArrayOrNull(tags),
      handle_status: stringToArrayOrNull(handle_status),
      order_status: stringToArrayOrNull(order_status),
      search_text,
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IOnlineOrder, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;
    this.saleService.getOnlineOrder({
      ...request,
      page,
      size: this.pageSize,
    })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$),
      ).subscribe((value) => {
      if (value.rows && Array.isArray(value.rows)) {
        this.rows = (value.rows || []).map(data => {
          const { items, ...rest } = data;
          return {
            children: items.map(i => ({ ...i, order_id: rest.id })),
            rowData: rest,
          };
        });
        this.rowTotal = value.meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
      }

      this.page = page;
    });
  };

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    const body = this.buildRequest();
    this.updateLocationAndState(body);
  }

  gotoPage(page = 1) {
    const body = this.buildRequest();
    this.updateLocationAndState({
      ...body,
      page,
    });
  }

  private updateLocationAndState(body: IOnlineOrder) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'products', 'customers', 'customer_groups', 'source', 'page', 'tags', 'handle_status', 'order_status', 'search_text'],
    );
    ['sites', 'products', 'customers', 'customer_groups', 'source', 'tags', 'handle_status', 'order_status'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IOnlineOrder {
    const value = formValue || this.filterForm.value;
    const { dateRange, sites, products, customers, customer_groups, source, tags, handle_status, order_status, search_text } = value;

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
      sites: sites || null,
      products: products || null,
      customers: customers || null,
      customer_groups: customer_groups || null,
      source: source || null,
      tags: tags || null,
      handle_status: handle_status || null,
      order_status: order_status || null,
      search_text: search_text || null,
    } as IOnlineOrder;
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('online_orders.title'),
      file_name: this.transloco.translate('online_orders.file_name'),
      sheet_name: this.transloco.translate('online_orders.file_name'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.parentColumns, this.transloco);
          return this.saleService.downloadOnlineOrderReport({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols: [
                    ...cols,
                    {
                      header: this.transloco.translate('product_name'),
                      name: 'product_name',
                      type: TABLE_DATA_TYPES.TEXT,
                    },
                    {
                      header: this.transloco.translate('item_total'),
                      name: 'item_total',
                      type: TABLE_DATA_TYPES.CURRENCY,
                    },
                  ],
                  children: {
                    key: 'items',
                  },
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

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId)),
    );
  }

  private getParentColumns(): ITableColumn [] {
    return [
      {
        title: 'online_orders.sale_date',
        key: 'sale_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'online_orders.site',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.order_no',
        key: 'sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.saleNoTmp,
        defaultShow: true,
      },
      {
        title: 'online_orders.customer_code',
        key: 'customer_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.full_name',
        key: 'full_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.mobile_phone',
        key: 'mobile_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.email',
        key: 'email',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.address',
        key: 'address',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.customer_notes',
        key: 'customer_notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.source',
        key: 'source_type',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.online_status',
        key: 'online_order_status',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.order_status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'online_orders.tags',
        key: 'tag_names',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'total',
        key: 'paid',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'online_orders.notes',
        key: 'notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'discount',
        key: 'discount',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'coupon',
        key: 'discount_coupon',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
    ];
  }

  private getChildrenColumns(): ITableColumn [] {
    return [
      {
        title: 'product_name',
        key: 'product_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.productNameTmp,
        defaultShow: true,
      },
      {
        title: 'item_total',
        key: 'item_total',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
        align: 'left',
      },
    ];
  }

}
