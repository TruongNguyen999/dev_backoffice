import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  STOCK_CATEGORY,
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
import { INVENTORY_IDS } from '@bo/inventory/constants/inventory';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToNumber,
  timespanToStrDate,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { getColumns } from '@bo/shared/utils/column-table';
import { NzMessageService } from 'ng-zorro-antd';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';

@Component({
  selector: 'be-transfer-orders-request',
  templateUrl: './transfer-orders-request.component.html',
  styleUrls: ['./transfer-orders-request.component.scss'],
})
export class TransferOrdersRequestComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  FilterStatus: string = null;

  rows: IRowData[] = [];
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  readonly reportId = INVENTORY_IDS.TRANSFER_ORDER_REQUEST;

  isLoading = false;
  isExporting = false;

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
    private message: NzMessageService,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'inventory.purchase_transfers.title';
    this.activatedRoute.data.subscribe(data => {
      this.FilterStatus = data.FilterStatus;
      if (this.FilterStatus) {
        this.header.title = 'inventory.purchase_transfers.title_approval';
      }
      // this.btnLabel =
      //   'inventory.create.' +
      //   STOCK_CATEGORY_TO_I18N_KEY[this.transactionCategory];
      // this.btnCreateLink = `/inventory/${
      //   STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
      // }/create`;
      // this.btnDetailLink = `/inventory/${
      //   STOCK_CATEGORY_TO_ROUTE_PATH[this.transactionCategory]
      // }/detail/`;
    });
    this.filterForm = this.fb.group({
      search_text: null,
      warehouse_id: null,
      to_warehouse_id: null,
      status: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from_date, to_date, page = 1 } = query;
    const { search_text, to_warehouse_id, warehouse_id, status } = query;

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
      warehouse_id: stringToArrayOrNull(warehouse_id),
      to_warehouse_id: stringToArrayOrNull(to_warehouse_id),
      status: stringToArrayOrNull(status),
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

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  goToPage(page = 1) {
    this.getReportData(null, page);
  }

  getReportData(body?: any, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;
    const from_date = timespanToStrDate(request.from_date);
    const to_date = timespanToStrDate(request.to_date);
    // Gán lại giá trị mới cho request
    request.from_date = from_date;
    request.to_date = to_date;

    if (this.FilterStatus) {
      request.status = STOCK_ORDER_STATUS.DRAFT;
    }
    this.inventoryService
      .getStockOrders({
        ...request,
        page,
        limit: this.pageSize,
        transaction_category: STOCK_CATEGORY.TRANSFER,
        company_id: this.appContext.user.company_id || '',
      })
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
      search_text,
      to_warehouse_id,
      warehouse_id,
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
      search_text,
      warehouse_id: stringToArrayOrNull(warehouse_id),
      to_warehouse_id: stringToArrayOrNull(to_warehouse_id),
      status: stringToArrayOrNull(status),
      transaction_category: STOCK_CATEGORY.TRANSFER,
    } as any;
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100000,
    };
    const meta = {
      title: this.transloco.translate('transfer_orders'),
      file_name: this.transloco.translate('transfer-order-report.filename'),
      sheet_name: this.transloco.translate('transfer-order-report.filename'),
    };

    const allCols = this.getAllColumns();
    const cols = getColumns([], allCols, this.transloco);

    this.inventoryService
      .downloadStockOrders({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols,
            },
          ],
        },
      })
      .pipe(
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, [
      'from_date',
      'to_date',
      'warehouse_id',
      'to_warehouse_id',
      'status',
    ]);
    ['warehouse_id', 'to_warehouse_id', 'status'].forEach(key => {
      query[key] = arrayToStringOrNull(body[key]);
    });

    this.updateCurrentLocation({ queryParams: { ...query } });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'inventory.purchase_transfers.code',
        key: 'reference_code',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.orderNoTpl,
        defaultShow: true,
      },
      {
        title: 'inventory.purchase_transfers.from_warehouse',
        key: 'warehouse_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'inventory.purchase_transfers.to_warehouse',
        key: 'to_warehouse_name',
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
  goOpenDetail(row) {
    const extras = this.FilterStatus ? { queryParams: { frompage: 'approval' } } : {};
    this.router.navigate(['/inventory/transfer-orders/detail', row.id], extras);
  }
  onOpenEdit(row) {
    const detailLink = `/inventory/transfer-orders/update/`;
    this.router.navigate([detailLink + row.id]);
  }
  onDelete(id) {
    this.isLoading = true;
    this.inventoryService.removeStockOrder(id).subscribe(res => {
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
}
