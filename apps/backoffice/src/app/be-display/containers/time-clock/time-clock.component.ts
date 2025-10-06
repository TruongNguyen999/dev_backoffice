import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ITimeClockReport } from '@bepos/models-v1';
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
import { INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { getColumns } from '@bo/shared/utils/column-table';

@Component({
  selector: 'be-time-clock',
  templateUrl: './time-clock.component.html',
  styleUrls: ['./time-clock.component.scss'],
})
export class TimeClockComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {

  rows: INestedNodeData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'time-clock';
  page = 1;
  parentColumns: ITableColumn[] = [];
  childrenColumns: ITableColumn[] = [];

  destroyed$ = new Subject<void>();

  filterForm: FormGroup;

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
    this.header.title = 'be_display.time_clock';
    this.parentColumns = this.getParentColumns();
    this.childrenColumns = this.getChildrenColumns();
    this.filterForm = this.fb.group({
      sites: null,
      employees: null,
      dateRange: [[startOfToday(), endOfToday()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { employees, sites } = query;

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
      employees: stringToArrayOrNull(employees),
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: ITimeClockReport, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1) {
    this.isLoading = true;
    this.beDisplayService.getTimeClockReport({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$),
      ).subscribe(({ rows, meta }) => {
      if (rows && Array.isArray(rows)) {
        this.rows = (rows || []).map(data => {
          const { items, ...rest } = data;
          return {
            children: items,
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

  private updateLocationAndState(body: ITimeClockReport) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'employees', 'page'],
    );
    ['sites', 'employees'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): ITimeClockReport {
    const value = formValue || this.filterForm.value;
    const { dateRange, sites, employees } = value;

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
      employees: employees || null,
    } as ITimeClockReport;
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('be_display.time_clock'),
      file_name: this.transloco.translate('be_display.time_clock_file_name'),
      sheet_name: this.transloco.translate('be_display.time_clock_file_name'),
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.parentColumns, this.transloco);
          return this.beDisplayService.downloadTimeClockReport({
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
                      header: this.transloco.translate('be_display.time_in'),
                      name: 'time_in',
                      type: TABLE_DATA_TYPES.DATETIME,
                    },
                    {
                      header: this.transloco.translate('be_display.time_out'),
                      name: 'time_out',
                      type: TABLE_DATA_TYPES.DATETIME,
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
        title: 'be_display.employee_name',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'be_display.duration',
        key: 'duration',
        dataType: TABLE_DATA_TYPES.DURATION,
        defaultShow: true,
      },
    ];
  }

  private getChildrenColumns(): ITableColumn [] {
    return [
      {
        title: 'be_display.time_in_image',
        key: 'clock_in_image',
        dataType: TABLE_DATA_TYPES.IMAGE,
        defaultShow: true,
      },
      {
        title: 'be_display.time_in',
        key: 'time_in',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'be_display.time_out_image',
        key: 'clock_out_image',
        dataType: TABLE_DATA_TYPES.IMAGE,
        defaultShow: true,
      },
      {
        title: 'be_display.time_out',
        key: 'time_out',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'be_display.duration',
        key: 'duration',
        dataType: TABLE_DATA_TYPES.DURATION,
        defaultShow: true,
      },
    ];
  }
}
