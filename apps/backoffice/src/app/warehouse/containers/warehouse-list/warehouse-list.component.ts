import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CAMPAIGN_TYPES, IMarketingList, IWarehouseList, PROMOTION_STATUS } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { WarehouseService } from '@bo/core/services/data/warehouse.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Observable, of, Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-warehouse-list',
  templateUrl: './warehouse-list.component.html',
  styleUrls: ['./warehouse-list.component.scss'],
})
export class WarehouseListComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  PROMOTION_STATUS = PROMOTION_STATUS;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'warehouse-list';
  page = 1;

  allColumns: ITableColumn[] = [];

  destroyed$ = new Subject<void>();
  filterForm: FormGroup;

  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;

  @ViewChild('renderCellAction', { static: true })
  renderCellAction: TemplateRef<ICellContext>;

  @ViewChild('renderTypeTmpl', { static: true })
  renderTypeTmpl: TemplateRef<ICellContext>;

  @ViewChild('renderSummary', { static: true })
  renderSummary: TemplateRef<ICellContext>;

  @ViewChild('renderLevel', { static: true })
  renderLevel: TemplateRef<ICellContext>;

  @ViewChild('renderCellIcons', { static: true })
  renderCellIcons: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private warehouseService: WarehouseService,
    private employeeService: EmployeeService,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private modal: NzModalService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'warehouse.title';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search: '',
      type: null,
      channels: null,
      dateRange: [[startOfToday(), endOfToday()]],
    });
    const body = this.buildRequest();
    this.getReportData(body, 1);
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { type, channels, search } = query;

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
      channels: stringToArrayOrNull(channels),
      type: type,
      search,
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IWarehouseList, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;
    this.warehouseService
      .getAllWarehouse({ ...request, page, limit: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe(
        (res) => {
          if (res && res['data']) {
            const data = res['data'] || {};
            const rows = data['warehouses'] || [];
            const meta = data['meta'] || {};
            if (rows && Array.isArray(rows)) {
              this.rows = rows;
              this.pageSize = meta.limit;
              this.numberOfRows = meta.totalPages;
            }
            this.page = page;
          }
        },
      );
  }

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

  private updateLocationAndState(body: IWarehouseList) {
    const query = this.mergeQuery(body, ['from', 'to', 'search', 'type', 'channels', 'page']);
    ['channels'].forEach((key) => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IWarehouseList {
    const value = formValue || this.filterForm.getRawValue();
    const { dateRange, search, type, channels } = value;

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
      search: search || null,
      type: type || null,
      channels: channels || null,
    } as IWarehouseList;
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'code',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'name',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderSummary,
        defaultShow: true,
      },
      {
        title: 'site.name',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'warehouse.saleOff',
        key: '',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'Trạng thái hoạt động',
        key: 'is_active',
        templateRef: this.renderCellStatus,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'Hành động',
        key: 'actions',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellIcons,
        defaultShow: true,
      },

    ];
  }

  onDelete(id: string) {
    this.isLoading = true;
    this.warehouseService
      .removeWarehouse(id)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('warehouse.deleted'),
          });
          this.getReportData(); // Refresh the warehouse list
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.delete_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }

  onLock(id: string) {
    this.isLoading = true;
    let newActiveState: boolean; // Declare in outer scope
    console.log('id', id)
    this.warehouseService
      .getWarehouseDetail(id)
      .pipe(
        switchMap((res) => {
          console.log('res', res)

          const warehouse = res.data.warehouses; // Adjust based on your API response structure
          newActiveState = !warehouse.is_active; // Toggle the is_active state
          return this.warehouseService.updatewarehouse(id, { is_active: newActiveState });
        }),
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate(
              // Use newActiveState to determine the message
              newActiveState ? 'warehouse.activate_success' : 'warehouse.deactivate_success'
            ),
          });
          this.getReportData(); // Refresh the warehouse list
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.toggle_active_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }

  onPermanentDelete(id: string) {
    this.modal.info({
      nzTitle: this.transloco.translate('warehouse.permanent_delete'),
      nzContent: 'Chức năng xóa vĩnh viễn chưa được triển khai',
    });
  }

  onStopAutoCampaign(id: string) {
    this.isLoading = true;
    this.warehouseService
      .updatewarehouse(id, { is_active: false })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('warehouse.stop_campaign_success'),
          });
          this.getReportData(); // Refresh the warehouse list
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.stop_campaign_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }

  onRestartAutoCampaign(id: string) {
    this.isLoading = true;
    this.warehouseService
      .updatewarehouse(id, { is_active: true })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('warehouse.restart_campaign_success'),
          });
          this.getReportData(); // Refresh the warehouse list
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.restart_campaign_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }
}