import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CAMPAIGN_TYPES,
  IMarketingList,
  PROMOTION_STATUS,
} from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { MarketingService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToNumber,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import {
  compareAsc,
  endOfDay,
  endOfToday,
  startOfDay,
  startOfToday,
} from 'date-fns';
import { NzModalService } from 'ng-zorro-antd';
import { of, Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { CreateCampaignComponent } from '../create-campaign/create-campaign.component';
import { CreateAutoCampaignComponent } from '../create-auto-campaign/create-auto-campaign.component';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-marketing-list',
  templateUrl: './marketing-list.component.html',
  styleUrls: ['./marketing-list.component.scss'],
})
export class MarketingListComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  PROMOTION_STATUS = PROMOTION_STATUS;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;

  // phân trang
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'marketing-list';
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

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private marketingService: MarketingService,
    private employeeService: EmployeeService,
    private appContext: AppContext,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
    private modal: NzModalService,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'PROMOTION / Chương trình khuyến mãi';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search_text: '',
      type: null,
      channels: null,
      dateRange: null,
    });
    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(() => {
        const body = this.buildRequest();
        this.getReportData(body, 1);
      });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { type, channels, search_text } = query;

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
      search_text,
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IMarketingList, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;

    this.marketingService
      .getAll(request, {
        page,
        limit: this.pageSize,
        search: request.search_text,
        type: request.type,
        channels: Array.isArray(request.channels)
          ? request.channels.join(',')
          : request.channels || '',
        date_from: request.from,
        date_to: request.to,
      })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe({
        next: async res => {
          console.log('respone trả về :', res);
          const { rows = [], meta = {} } = res;
          this.rows = rows;
          this.pageSize = meta.limit;
          this.numberOfRows = meta.totalPages;
          this.page = meta.page;
          this.isLoading = false;
          this.total = meta.total;
          this.pageIndex = meta.page;
        },
      });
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

  private updateLocationAndState(body: IMarketingList) {
    const query = this.mergeQuery(body, [
      'from',
      'to',
      'search_text',
      'type',
      'channels',
      'page',
    ]);
    ['channels'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IMarketingList {
    const value = formValue || this.filterForm.getRawValue();
    const { dateRange, search_text, type, channels } = value;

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
      search_text: search_text || null,
      type: type || null,
      channels: channels || null,
    } as IMarketingList;
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'name',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderSummary,
        defaultShow: true,
      },
      {
        title: 'start_date',
        key: 'limit_from_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'expire_date',
        key: 'limit_to_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'marketing.channels',
        key: 'channels',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'marketing.type',
        key: 'type',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderTypeTmpl,
        defaultShow: true,
      },
      {
        title: 'marketing.status',
        key: 'active',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellStatus,
        defaultShow: true,
      },
      {
        title: 'marketing.no_of_targets',
        key: 'no_of_targets',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'marketing.no_of_redeemed',
        key: 'no_of_redeemed',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'marketing.action',
        key: '_id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellAction,
        defaultShow: true,
      },
    ];
  }

  private getColumns() {
    // return this.appContext.employeeId$.pipe(
    //   switchMap(employeeId => this.employeeService
    //     .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    // );
    return of({ columns: this.allColumns });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('marketing.list_campaigns'),
      file_name: this.transloco.translate('marketing.file_name'),
      sheet_name: this.transloco.translate('marketing.file_name'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.marketingService.downloadCampaignList({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols: cols.filter(c => c.name !== '_id'),
                },
              ],
            },
          });
        }),
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  onDelete(id: string) {
    this.isLoading = true;
    this.marketingService.deletePromotion({ id }).subscribe(() => {
      this.getReportData(this.buildRequest(), this.page);
    });
  }

  onStopAutoCampaign(id: string) {
    this.isLoading = true;
    this.marketingService.stopAutoPromotion({ id }).subscribe(() => {
      this.getReportData(this.buildRequest(), this.page);
    });
  }

  onRestartAutoCampaign(id: string) {
    this.isLoading = true;
    this.marketingService.restartAutoPromotion({ id }).subscribe(() => {
      this.getReportData(this.buildRequest(), this.page);
    });
  }

  openModal(title: string, auto: string, promotionGiftId?: string): void {
    if (auto == '1') {
      const modalRef = this.modal.create({
        nzTitle: title,
        nzContent: CreateCampaignComponent,
        nzWidth: 1000,
        nzFooter: null,
      });
      modalRef.afterClose.subscribe(result => {
        if (result === 'success') {
          this.getReport(this.buildRequest(), this.page);
        }
      });
    } else {
      const modalRef = this.modal.create({
        nzTitle: title,
        nzContent: CreateAutoCampaignComponent,
        nzWidth: 1000,
        nzFooter: null,
      });
      modalRef.afterClose.subscribe(result => {
        if (result === 'success') {
          this.getReport(this.buildRequest(), this.page);
        }
      });
    }
  }

  openCreateCampaignModal(): void {
    this.openModal('Thêm chương trình khuyến mãi', '1');
  }
  openCreateCampaignAutoModal(): void {
    this.openModal('Thêm chương trình khuyến mãi', '2');
  }
}
