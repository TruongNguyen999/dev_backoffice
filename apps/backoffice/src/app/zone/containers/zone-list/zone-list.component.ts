import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CAMPAIGN_TYPES, IMarketingList, ISiteList, IZoneList, PROMOTION_STATUS } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { of, Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { ZoneService } from '@bo/core/services/data/zone';

@Component({
  selector: 'be-zone-list',
  templateUrl: './zone-list.component.html',
  styleUrls: ['./zone-list.component.scss'],
})
export class ZoneListComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  PROMOTION_STATUS = PROMOTION_STATUS;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'zone-list';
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
    private zoneService: ZoneService,
    private employeeService: EmployeeService,
    private appContext: AppContext,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
    private siteService: SiteService // Added for potential export functionality
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'zone.title';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search_text: '',
      type: null,
      channels: null,
      dateRange: [[startOfToday(), endOfToday()]],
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
      search_text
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
    this.zoneService.getAllZone({ ...request, page, limit: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(res => {
        console.log('API Response:', res);
        if (res && res['data']) {
          const data = res['data'] || {};
          const rows = data['TableSections'] || [];
          const meta = data['meta'] || {};
          console.log('Rows:', rows);
          if (rows && Array.isArray(rows)) {
            this.rows = rows;
            this.pageSize = meta.limit;
            this.numberOfRows = meta.totalPages;
          }
          this.page = page;
        }
      }, error => {
        console.error('Error:', error);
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

  private updateLocationAndState(body: IZoneList) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'search_text', 'type', 'channels', 'page']
    );
    ['channels'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IZoneList {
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
    } as IZoneList;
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
        title: 'marketing.status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellStatus,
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
    return of({ columns: this.allColumns });
  }

  // // Action methods
  // onDelete(id: string) {
  //   this.isLoading = true;
  //   this.zoneService.deleteZone({ id })
  //     .pipe(
  //       finalize(() => this.isLoading = false),
  //       takeUntil(this.destroyed$)
  //     ).subscribe(() => {
  //       this.getReportData(this.buildRequest(), this.page);
  //     }, error => {
  //       console.error('Error deleting zone:', error);
  //     });
  // }

  // onStopAutoCampaign(id: string) {
  //   this.isLoading = true;
  //   this.zoneService.stopAutoZone({ id })
  //     .pipe(
  //       finalize(() => this.isLoading = false),
  //       takeUntil(this.destroyed$)
  //     ).subscribe(() => {
  //       this.getReportData(this.buildRequest(), this.page);
  //     }, error => {
  //       console.error('Error stopping zone:', error);
  //     });
  // }

  // onRestartAutoCampaign(id: string) {
  //   this.isLoading = true;
  //   this.zoneService.restartAutoZone({ id })
  //     .pipe(
  //       finalize(() => this.isLoading = false),
  //       takeUntil(this.destroyed$)
  //     ).subscribe(() => {
  //       this.getReportData(this.buildRequest(), this.page);
  //     }, error => {
  //       console.error('Error restarting zone:', error);
  //     });
  // }
}