import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTIVITY_ACTIONS, ACTIVITY_ENTITIES, IStaffActivitiesRequest } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { AuditService } from '@bo/core/services/data/audit.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';


@Component({
  selector: 'be-activity-list',
  templateUrl: './activity-list.component.html',
  styleUrls: ['./activity-list.component.scss'],
})
export class ActivityListComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  ACTIVITY_ENTITIES = ACTIVITY_ENTITIES;
  ACTIVITY_ACTIONS = ACTIVITY_ACTIONS;

  actionClass = {
    [ACTIVITY_ACTIONS.COMPLETE]: 'be-text-success',
    [ACTIVITY_ACTIONS.DELETE]: 'be-text-danger',
    [ACTIVITY_ACTIONS.VOID]: 'be-text-danger',
    [ACTIVITY_ACTIONS.UNDELETE]: 'be-text-danger',
    [ACTIVITY_ACTIONS.OPEN]: 'be-text-danger'
  }

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;

  @ViewChild('renderCellTranslate', {static: true}) renderCellTranslate: TemplateRef<ICellContext>;
  @ViewChild('renderCellEntity', {static: true}) renderCellEntity: TemplateRef<ICellContext>;

  allColumns: ITableColumn[] = [];
  readonly reportId = 'ACTIVITIES_STAFF';

  filterForm: FormGroup;
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }
  destroyed$ = new Subject<void>();
  page = 1;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private auditService: AuditService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'staff_activities';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: null,
      employees: null,
      actions: null,
      dateRange: [[new Date(), new Date()]],
      entities: null,
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, employees, actions, entities } = query;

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
      actions: stringToArrayOrNull(actions),
      entities: stringToArrayOrNull(entities),
    };
    this.filterForm.patchValue(pendingValue);

    this.getReportData(this.buildReportBodyRequest(pendingValue), page);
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
    this.updateLocationAndState({
      ...this.buildReportBodyRequest(),
      page: 1
    });
  }

  goToPage(page = 1) {
    this.updateLocationAndState({
      ...this.buildReportBodyRequest(),
      page
    });
  }

  getReportData(body?: IStaffActivitiesRequest, page = 1) {
    body = body || this.buildReportBodyRequest();
    this.getReport(body, page);
  }

  getReport(request: IStaffActivitiesRequest, page = 1) {
    this.isLoading = true;
    this.auditService
      .getStaffActivities<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal._no_of_rows;
        }
        this.page = page;
      });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildReportBodyRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('staff_activities'),
      file_name: this.transloco.translate('staff_activities.filename'),
      sheet_name: this.transloco.translate('staff_activities.filename')
    };
    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.auditService.downloadStaffActivities({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols: cols.map(col => {
                    if (col.name === '_created_date') {
                      return {
                        ...col,
                        name: '_created_at',
                        type: TABLE_DATA_TYPES.DATE
                      }
                    } else if (col.name === '_created_time') {
                      return {
                        ...col,
                        name: '_created_at',
                        type: TABLE_DATA_TYPES.TIME
                      }
                    }
                    return {...col}
                  })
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

  private buildReportBodyRequest(formValue?: any): IStaffActivitiesRequest {
    const value = formValue || this.filterForm.value;
    const { sites, employees, actions, dateRange, entities } = value;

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
      employees: employees ? employees : null,
      actions: actions ? actions : null,
      entities: entities ? entities : null,
    } as IStaffActivitiesRequest;
  }

  private updateLocationAndState(body: IStaffActivitiesRequest) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'employees', 'actions', 'entities', 'page'],
      false,
    );
    ['sites', 'employees', 'actions', 'entities'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'date',
        key: '_created_date',
        propName: '_created_at',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true
      },
      {
        title: 'time',
        key: '_created_time',
        propName: '_created_at',
        dataType: TABLE_DATA_TYPES.TIME,
        defaultShow: true
      },
      {
        title: 'location',
        key: '_site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'employee',
        key: '_employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'action',
        key: '_action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellTranslate
      },
      {
        title: 'entity',
        key: '_entity',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellEntity
      },
      {
        title: 'notes',
        key: '_notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
    ]
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }
}
