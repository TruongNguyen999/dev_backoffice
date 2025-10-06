import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IFeedbackHistory } from '@bepos/models-v1';
import { saveAs } from 'file-saver';

import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { BeDisplayService } from '@bo/core/services/data/be-display.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { forEach } from 'lodash-es';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-feedback-history',
  templateUrl: './feedback-history.component.html',
  styleUrls: ['./feedback-history.component.scss'],
})
export class FeedbackHistoryComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {

  rows: INestedNodeData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'feedback-history';
  page = 1;
  parentColumns: ITableColumn[] = [];
  childrenColumns: ITableColumn[] = [];

  destroyed$ = new Subject<void>();

  filterForm: FormGroup;

  @ViewChild('answerTpl', { static: true })
  answerTpl: TemplateRef<ICellContext>;

  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private  beDisplayService: BeDisplayService,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'be_display.feedback_history';
    this.parentColumns = this.getParentColumns();
    this.childrenColumns = this.getChildrenColumns();
    this.filterForm = this.fb.group({
      sites: null,
      displays: null,
      dateRange: [[startOfToday(), endOfToday()]],
      customer_groups: null,
      questions: null,
      customers: null,
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { displays, sites, customers, customer_groups, questions } = query;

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
      displays: stringToArrayOrNull(displays),
      customers: stringToArrayOrNull(customers),
      customer_groups: stringToArrayOrNull(customer_groups),
      questions: stringToArrayOrNull(questions),
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IFeedbackHistory, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;
    this.beDisplayService.getFeedbackHistory({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$),
      ).subscribe(({ rows, meta }) => {
      if (rows && Array.isArray(rows)) {
        this.rows = (rows || []).map(data => {
          const { questions, ...rest } = data;
          return {
            children: questions.sort((a, b) => b.time_in - a.time_in),
            rowData: rest,
          };
        });
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
      }
      this.page = page;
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

  private updateLocationAndState(body: IFeedbackHistory) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'displays', 'customers', 'customer_groups', 'questions', 'page'],
    );
    ['sites', 'displays', 'customers', 'customer_groups', 'questions'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IFeedbackHistory {
    const value = formValue || this.filterForm.value;
    const { dateRange, sites, displays, customers, customer_groups, questions } = value;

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
      displays: displays || null,
      customers: customers || null,
      customer_groups: customer_groups || null,
      questions: questions || null,
    } as IFeedbackHistory;
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('be_display.feedback_history'),
      file_name: this.transloco.translate('be_display.feed_back_file_name'),
      sheet_name: this.transloco.translate('be_display.feed_back_file_name'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.parentColumns, this.transloco);
          return this.beDisplayService.downloadFeedbackHistoryReport({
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
                      header: this.transloco.translate('be_display.question'),
                      name: 'title',
                      type: TABLE_DATA_TYPES.TEXT,
                    },
                    {
                      header: this.transloco.translate('be_display.answers'),
                      name: 'answers',
                      type: TABLE_DATA_TYPES.ARRAY,
                      dictionary: [
                        {
                          name: 'additional_opinion',
                          value: this.transloco.translate('others')
                        }
                      ]
                    },
                  ],
                  children: {
                    key: 'questions',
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
        title: 'be_display.customer_name',
        key: 'customer_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'be_display.customer_phone',
        key: 'customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'be_display.site_name',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'be_display.created_at',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true,
      },
    ];
  }

  private getChildrenColumns(): ITableColumn [] {
    return [
      {
        title: 'be_display.question',
        key: 'title',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'be_display.answers',
        key: 'answers',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.answerTpl,
        defaultShow: true,
      },
    ];
  }
}
