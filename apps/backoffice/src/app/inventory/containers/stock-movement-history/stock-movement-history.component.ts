import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IStockMovementHistoryRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { INVENTORY_IDS } from '@bo/inventory/constants/inventory';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToNumber,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { memoize } from 'lodash-es';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

export enum stockAction {
  Initstock = 'initstock',
  Sold = 'sold',
  Newstock = 'newstock',
  Return = 'return',
  Adjustment = 'adjustment',
  Transfer = 'transfer',
  Internal_use = 'internal_use',
  Damaged = 'damaged',
  Voided = 'voided',
  Expired = 'expired',
  Allocated = 'allocated',
  Counted = 'counted',
  Other = 'other',
}

export const stockActionTranslate = {
  [stockAction.Initstock]: 'initstock_action',
  [stockAction.Sold]: 'sold_action',
  [stockAction.Newstock]: 'newstock_action',
  [stockAction.Return]: 'return_action',
  [stockAction.Adjustment]: 'adjustment_action',
  [stockAction.Transfer]: 'transfer_action',
  [stockAction.Internal_use]: 'internal_use_action',
  [stockAction.Damaged]: 'damaged_action',
  [stockAction.Voided]: 'voided_action',
  [stockAction.Expired]: 'expired_action',
  [stockAction.Allocated]: 'allocated_action',
  [stockAction.Counted]: 'counted_action',
  [stockAction.Other]: 'other_action',
}
@Component({
  selector: 'be-stock-movement-history',
  templateUrl: './stock-movement-history.component.html',
  styleUrls: ['./stock-movement-history.component.scss']
})
export class StockMovementHistoryComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  readonly reportId = INVENTORY_IDS.STOCK_MOVEMENT_HISTORY;

  isLoading = false;
  isExporting = false;

  @ViewChild('renderCellOrderNo', { static: true }) renderCellOrderNo: TemplateRef<ICellContext>;
  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;
  @ViewChild('orderNoTpl', { static: true }) orderNoTpl: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }
  get products() {
    return this.filterForm.get('products') as FormControl;
  }
  get actions(): FormControl {
    return this.filterForm.get('actions') as FormControl
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl
  }
  destroyed$ = new Subject<void>();
  page = 1;

  getAction = memoize((stockActionValue) => {
    return stockActionTranslate[stockActionValue];
  });

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    public transloco: TranslocoService,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'stock_movement_history';
    this.filterForm = this.fb.group({
      products: [[]],
      sites: [[]],
      actions: [[]],
      dateRange: [[new Date(), new Date()]],
    });
    this.allColumns = this.getAllColumns();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { products, sites, actions } = query;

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
      products: stringToArrayOrNull(products),
      sites: stringToArrayOrNull(sites),
      actions: actions ? actions.split(',') : null
    };

    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  getReportData(body?: IStockMovementHistoryRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  goToPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReport(request: IStockMovementHistoryRequestBody, page = 1) {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.inventoryService
      .getStockMovementHistory<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows.map(item => {
          const value = item;
          item.order_no = item._action === "transfer" ? item._stock_order_no : item._order_no;
          return value;
        });
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;
        this.page = page;
      });
  }

  private buildRequestBody(formValue?: any): IStockMovementHistoryRequestBody {
    formValue = formValue || this.filterForm.value;
    const { products, sites, actions, dateRange } = formValue;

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
      products: products ? products : null,
      sites: sites ? sites : null,
      actions: actions ? actions : null,
      ...dateRangeSelected
    } as IStockMovementHistoryRequestBody;
  }

  private updateLocationAndState(body: IStockMovementHistoryRequestBody) {
    const { sites, products } = body;

    const query = this.mergeQuery(body,
      ['products', 'sites', 'actions', 'from', 'to', 'page']);
    query.products = arrayToStringOrNull(products);
    query.sites = arrayToStringOrNull(this.sites);
    query.actions = arrayToStringOrNull(this.actions);

    ['sites', 'products', 'actions'].forEach(key => {
      query[key] = arrayToStringOrNull(body[key]);
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  onExcelExport() {
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('stock_movement_history'),
      file_name: this.transloco.translate('stock_movement_history.filename'),
      sheet_name: this.transloco.translate('stock_movement_history.filename'),
    };
    this.isExporting = true;
    this.inventoryService.downloadStockMovementHistory({
      ...request,
      meta: {
        file_name: meta.file_name,
        sheets: [
          {
            tabName: meta.file_name,
            title: meta.title,
            cols: [
              {
                header: this.transloco.translate('product'),
                name: '_product_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('code'),
                name: '_product_code',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('variant'),
                name: '_product_variant',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('sku_barcode'),
                name: '_product_barcode',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('date_time'),
                name: '_created_at',
                type: TABLE_DATA_TYPES.DATETIME,
              },
              {
                header: this.transloco.translate('staff'),
                name: '_employee_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('adjusted_quantity'),
                name: '_quantity',
                type: TABLE_DATA_TYPES.NUMBER,
              },
              {
                header: this.transloco.translate('action'),
                name: '_action',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('from'),
                name: '_from_site',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('to'),
                name: '_to_site',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('order_no'),
                name: '_order_no',
                type: TABLE_DATA_TYPES.TEXT,
              }
            ]
          }
        ]
      },
    })
      .pipe(
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'product_name',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'product_code',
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
        title: 'sku_barcode',
        key: '_product_barcode',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'date_time',
        key: '_created_at',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'staff',
        key: '_employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'adjusted_quantity',
        key: '_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'action',
        key: '_action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellAction,
        defaultShow: true,
      },
      {
        title: 'from',
        key: '_from_site',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'to',
        key: '_to_site',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'order_no',
        key: '_order_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellOrderNo,
        defaultShow: true,
      }
    ];
  }
}
