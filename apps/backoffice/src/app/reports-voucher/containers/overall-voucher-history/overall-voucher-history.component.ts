import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IOverallVoucherRequestBody, VOUCHER_STATUS } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { VoucherService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-overall-voucher-history',
  templateUrl: './overall-voucher-history.component.html',
  styleUrls: ['./overall-voucher-history.component.scss'],
})
export class OverallVoucherHistoryComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  allColumns: ITableColumn[] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  page = 1;
  readonly reportId = REPORT_IDS.OVERALL_VOUCHER_HISTORY;

  @ViewChild('renderCellTranslate', { static: true }) renderCellTranslate: TemplateRef<ICellContext>;
  @ViewChild('renderHistory', { static: true }) renderHistory: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();

  queryParams = {
    sites: null,
    sources: null,
    from: null,
    to: null
  };

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private voucherService: VoucherService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'voucher_history';
    this.filterForm = this.fb.group({
      sites: null,
      sources: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, sources } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = null;
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      sources: stringToArrayOrNull(sources)
    };
    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  goToPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReportData(body?: IOverallVoucherRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  getReport(request: IOverallVoucherRequestBody, page = 1) {
    this.isLoading = true;
    this.voucherService
      .retrieveVoucherOverall<IRowData>({
        ...request,
        page,
        size: this.pageSize
      })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(({ rows }) => {
        this.rows = rows.map(row => {
          return {
            status: {
              _no_of_active: VOUCHER_STATUS.ACTIVE,
              _no_of_redeemed: VOUCHER_STATUS.REDEEMED,
              _no_of_expired: VOUCHER_STATUS.ACTIVE,
            },
            expired: {
              _no_of_active: false,
              _no_of_redeemed: null,
              _no_of_expired: true,
            },
            ...row
          };
        });
        this.numberOfRows = +rows.length;
        this.page = page;
        this.queryParams = {
          sites: request.sites,
          sources: request.sources,
          from: request.from,
          to: request.to
        }
      })
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('voucher_history'),
      file_name: this.transloco.translate('voucher_history.filename'),
      sheet_name: this.transloco.translate('voucher_history.filename')
    };
    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.voucherService.downloadVoucherOverall({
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
          })
        }),
        finalize(() => this.isExporting = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }

  private buildRequestBody(formValue?: any): IOverallVoucherRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, dateRange, sources } = value;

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
      sites,
      sources: sources ? sources : null
    } as IOverallVoucherRequestBody;
  }

  private updateLocationAndState(body: IOverallVoucherRequestBody) {
    const query = this.mergeQuery(
      body,
      [ 'from', 'to', 'sites', 'sources', 'page' ]
    );
    ['sites', 'sources'].forEach(key => {
      if (body[key]) {
        query[key]= arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'voucher_type',
        key: '_type',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellTranslate
      },
      {
        title: 'total_issued',
        key: '_no_of_issued',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'active',
        key: '_no_of_active',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        align: 'right',
        templateRef: this.renderHistory
      },
      {
        title: 'redeemed',
        key: '_no_of_redeemed',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        align: 'right',
        templateRef: this.renderHistory
      },
      {
        title: 'expired',
        key: '_no_of_expired',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        align: 'right',
        templateRef: this.renderHistory
      },
    ]
  }
}
