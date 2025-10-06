import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  STOCK_CATEGORY_TO_I18N_KEY,
  STOCK_CATEGORY_TO_ROUTE_PATH,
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
import {
  INVENTORY_IDS,
  STOCK_ORDER_FLOWS,
} from '@bo/inventory/constants/inventory';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import {
  arrayToStringOrNull,
  stringToNumber,
  timespanToStrDate,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-purchase-orders-request',
  templateUrl: './purchase-orders-request.component.html',
  styleUrls: ['./purchase-orders-request.component.scss'],
})
export class PurchaseOrdersRequestComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  numberOfRows = 0;
  pageSize = 100;
  allColumns: ITableColumn[] = [];
  readonly reportId = INVENTORY_IDS.PURCHASE_ORDER_REQUEST;

  isLoading = false;
  isExporting = false;
  transactionCategory: string = 'purchase_order';
  btnLabel: string = 'purchase_order';
  btnCreateLink: string;
  btnDetailLink: string;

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
  flow = STOCK_ORDER_FLOWS.EXTERNAL;
  STOCK_ORDER_FLOWS = STOCK_ORDER_FLOWS;
  tabIndex = 0;

  constructor(
    activatedRoute: ActivatedRoute,
    router: Router,
    location: Location,
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private header: HeaderService,
    private transloco: TranslocoService,
    private message: NzMessageService,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'inventory.purchase_orders';
    this.activatedRoute.data.subscribe(data => {
      this.transactionCategory = data.TransactionCategory;
      this.header.title =
        'inventory.' + STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
      this.btnLabel =
        'inventory.create.' +
        STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
      this.btnCreateLink = `/inventory/${STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
        }/create`;
      this.btnDetailLink = `/inventory/${STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
        }/detail/`;
    });
    this.filterForm = this.fb.group({
      search: null,
      status: null,
      supplier_id: null,
      available_at_sites: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.allColumns = this.getAllColumns();

    this.updateLocationAndState(this.buildRequestBody());
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from_date, to_date, page = 1 } = query;
    const { search, status } = query;

    from_date = stringToNumber(from_date);
    to_date = stringToNumber(to_date);
    page = stringToNumber(page);

    const dateFrom = from_date ? new Date(from_date) : 0;
    const dateTo = to_date ? new Date(to_date) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    // this.flow = flow || STOCK_ORDER_FLOWS.EXTERNAL;
    // this.tabIndex = this.flow === STOCK_ORDER_FLOWS.EXTERNAL ? 0 : 1;

    const pendingValue = {
      dateRange,
      search,
      // from_sites_external:
      //   flow === STOCK_ORDER_FLOWS.EXTERNAL
      //     ? stringToArrayOrNull(from_sites)
      //     : null,
      // from_sites_internal:
      //   flow === STOCK_ORDER_FLOWS.INTERNAL
      //     ? stringToArrayOrNull(from_sites)
      //     : null,
      // to_sites: stringToArrayOrNull(to_sites),
      // status: stringToArrayOrNull(status),
    };

    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
    this.header.title = '';
  }

  getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'code',
        key: 'reference_code',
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
        title: 'inventory.purchase_transfers.updated_at',
        key: 'modified_at',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellDate,
        defaultShow: true,
      },
      {
        title: 'inventory.purchase_transfers.updated_by',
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
      }, this.transactionCategory)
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
        } else if (res && res.error && res.msg) {
          this.message.warning(this.transloco.translate(res.msg));
        }
      });
  }

  buildRequestBody(formValue?: any): any {
    const value = formValue || this.filterForm.value;
    const {
      search,
      supplier_id,
      available_at_sites,
      status,
      dateRange,
    } = value;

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
      search,
      supplier_id,
      available_at_sites,
      status,
      transaction_category: this.transactionCategory
    } as any;
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, [
      'from_date',
      'to_date',
      'search',
      'supplier_id',
      'available_at_sites',
      'status',
    ]);
    ['status'].forEach(key => {
      query[key] = arrayToStringOrNull(body[key]);
    });

    this.updateCurrentLocation({ queryParams: { ...query } });
  }

  onOpenEdit(row) {
    const detailLink = `/inventory/${STOCK_CATEGORY_TO_ROUTE_PATH[row.transaction_category]
      }/update/`;
    this.router.navigate([detailLink + row.id]);
  }
  onDelete(id) {
    this.isLoading = true;
    this.inventoryService.removeStockOrder(id, this.transactionCategory).subscribe(res => {
      if (
        res &&
        res.error === 0 &&
        isNonEmptyData(res.data) &&
        isNonEmptyData(res.data.deletedStockTransaction)
      ) {
        this.message.success(this.transloco.translate('delete_success'));
        this.onSubmit();
      } else if (res && res.msg) {
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }
  onOpenCreateReceipt(row) {
    this.router.navigate(['/inventory/purchase-receipts/create'], {
      queryParams: { parent_id: row.id },
    });
  }
  onOpenCreateIssue(row) {
    this.router.navigate(['/inventory/purchase-issues/create'], {
      queryParams: { parent_id: row.id },
    });
  }
}
