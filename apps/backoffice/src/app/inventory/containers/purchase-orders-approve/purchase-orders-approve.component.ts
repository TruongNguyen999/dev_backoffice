import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  STOCK_CATEGORY_TO_I18N_KEY,
  STOCK_CATEGORY_TO_ROUTE_PATH,
  STOCK_ORDER_STATUS,
  STOCK_STATUS_LABELS,
} from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';
import { INVENTORY_IDS } from '@bo/inventory/constants/inventory';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { stringToNumber, timespanToStrDate } from '@bo/shared/utils/converter';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-purchase-orders-approve',
  templateUrl: './purchase-orders-approve.component.html',
  styleUrls: ['./purchase-orders-approve.component.scss'],
})
export class PurchaseOrdersApproveComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  STOCK_ORDER_STATUS = STOCK_ORDER_STATUS;

  transactionCategory: string = 'purchase_order';
  btnDetailLink: string;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  readonly reportId = INVENTORY_IDS.PURCHASE_ORDER_APPROVE;

  isLoading = false;

  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderCellDate', { static: true })
  renderCellDate: TemplateRef<ICellContext>;
  @ViewChild('renderCellCreatedBy', { static: true })
  renderCellCreatedBy: TemplateRef<ICellContext>;
  @ViewChild('renderCellModifiedBy', { static: true })
  renderCellModifiedBy: TemplateRef<ICellContext>;
  @ViewChild('renderAction', { static: true }) renderAction: TemplateRef<
    ICellContext
  >;
  @ViewChild('orderNoTpl', { static: true }) orderNoTpl: TemplateRef<
    ICellContext
  >;

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();
  page = 1;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'inventory.purchase_orders_approve';
    this.activatedRoute.data.subscribe(data => {
      this.transactionCategory = data.TransactionCategory;
      this.header.title =
        'inventory.approve.' +
        STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
      this.btnDetailLink = `/inventory/${
        STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
      }/detail/`;
    });
    this.filterForm = this.fb.group({
      search_text: null,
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

    let { from_date, to_date, page = 1 } = query;
    const { search_text } = query;

    from_date = stringToNumber(from_date);
    to_date = stringToNumber(to_date);
    page = stringToNumber(page);

    const dateFrom = from_date ? new Date(from_date) : 0;
    const dateTo = to_date ? new Date(to_date) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      dateRange,
      search_text,
      status: STOCK_ORDER_STATUS.DRAFT,
    };

    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'name',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.orderNoTpl,
      },
      {
        title: 'suppliers',
        key: 'supplier_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellStatus,
        defaultShow: true,
      },
      {
        title: 'created_at',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellDate,
        defaultShow: true,
      },
      {
        title: 'created_by',
        key: 'created_by_employee_id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellCreatedBy,
        defaultShow: true,
      },
      {
        title: 'inventory.transfer_product.updated_at',
        key: 'modified_at',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellDate,
        defaultShow: true,
      },
      {
        title: 'inventory.transfer_product.updated_by',
        key: 'modified_by_employee_id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellModifiedBy,
        defaultShow: true,
      },
      {
        title: '',
        key: 'id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderAction,
        defaultShow: true,
      },
    ];
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  getReportData(body?: any, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  goToPage(page = 1) {
    this.getReportData(null, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;

    const from_date = timespanToStrDate(request.from_date);
    const to_date = timespanToStrDate(request.to_date);
    // Gán lại giá trị mới cho request
    request.from_date = from_date;
    request.to_date = to_date;

    this.inventoryService
      .getStockOrders({
        ...request,
        page,
        limit: this.pageSize,
        transaction_category: this.transactionCategory,
        company_id: this.appContext.user.company_id || '',
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(res => {
        if (
          res &&
          res.error === 0 &&
          isNonEmptyData(res.data) &&
          isNonEmptyData(res.data.stock_transactions)
        ) {
          this.rows = res.data.stock_transactions || [];
          const meta = res.data.meta || {};
          this.numberOfRows = meta.total;
          this.page = page;
        }
      });
  }

  renderCreatedBy(row) {
    if (row && isNonEmptyData(row.created_by_employee)) {
      return getEmployeeFullName(row.created_by_employee);
    }
    return '';
  }
  renderModifiedBy(row) {
    if (row && isNonEmptyData(row.modified_by_employee)) {
      return getEmployeeFullName(row.modified_by_employee);
    }
    return '';
  }
  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }
  getStatusName(status): string {
    return STOCK_STATUS_LABELS[status];
  }

  private buildRequestBody(formValue?: any): any {
    const value = formValue || this.filterForm.value;
    const { search_text, dateRange } = value;

    let dateRangeSelected: {
      from_date?: number;
      to_date?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from_date: +startOfDay(dateRange[0]),
        to_date: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = { from_date: null, to_date: null };
    }

    return {
      ...dateRangeSelected,
      search_text,
      status: STOCK_ORDER_STATUS.DRAFT,
    } as any;
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, ['from_date', 'to_date']);

    this.updateCurrentLocation({
      queryParams: query,
    });
  }
}
