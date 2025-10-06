import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BOOKING_STATUS, IScheduleRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { ScheduleService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { BOOKING_BACKGROUND_COLORS, BOOKING_COLORS } from '@bo/schedule/constants/colors';
import { DATE_PICKER_MODE } from '@bo/schedule/constants/types';
import { IRowData } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { DayService, EventSettingsModel, NavigatingEventArgs, WeekService } from '@syncfusion/ej2-angular-schedule';
import {
  addMinutes,
  compareAsc,
  differenceInDays,
  differenceInMinutes,
  endOfDay,
  endOfWeek,
  startOfDay,
  startOfWeek
} from 'date-fns';
import { uniqBy } from 'lodash-es';
import { forkJoin, of, ReplaySubject, Subject } from 'rxjs';
import { delay, finalize, map, switchMap, take, takeUntil } from 'rxjs/operators';

enum MODES {
  LIST = 'list',
  CALENDAR = 'calendar'
}

enum VIEWS {
  DAY = 'Day',
  WEEK = 'WEEK'
}

@Component({
  selector: 'be-schedule-dashboard',
  templateUrl: './schedule-dashboard.component.html',
  styleUrls: ['./schedule-dashboard.component.scss'],
  providers: [
    DayService,
    WeekService
  ],
})
export class ScheduleDashboardComponent
  extends BaseRoutedComponent
  implements BrOnInit, OnDestroy, BrOnSameNavigation, BrAfterParseLocation {
  MODES = MODES;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 100_000;
  isLoading = false;

  isSiteLoading = false;
  isSiteAvailableToBook = true;

  pickerMode: DATE_PICKER_MODE = DATE_PICKER_MODE.WEEK;

  filterForm: FormGroup;
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  destroyed$ = new Subject<void>();
  page = 1;

  selectedDate = new Date();
  eventSettings: EventSettingsModel = {
    dataSource: [],
  };

  mode: MODES = MODES.CALENDAR;

  currentView: VIEWS | string = VIEWS.WEEK;
  scheduleCreated$ = new ReplaySubject(1);
  employeeResources = [];
  blocks = [];

  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    private scheduleService: ScheduleService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'schedule';
    this.filterForm = this.fb.group({
      sites: [null, [Validators.required]],
      employees: null,
      assigned_staff: null,
      technicians: null,
      status: null,
      tags: null,
      customers: null,
      search_text: null,
      dateRange: [[startOfWeek(new Date()), endOfWeek(new Date())]],
    });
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

    let { from, to, page = 1 } = query;
    const { sites, employees, assigned_staff, technicians, status, tags, customers, search_text, mode } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];

      if (differenceInDays(dateTo, dateFrom) === 6) {
        this.pickerMode = DATE_PICKER_MODE.WEEK;
      } else {
        this.pickerMode = DATE_PICKER_MODE.DAY;
      }
    }

    const pendingValue = {
      dateRange,
      sites,
      employees: stringToArrayOrNull(employees),
      assigned_staff: stringToArrayOrNull(assigned_staff),
      technicians: stringToArrayOrNull(technicians),
      status: stringToArrayOrNull(status),
      tags: stringToArrayOrNull(tags),
      customers: stringToArrayOrNull(customers),
      search_text,
    };
    this.filterForm.patchValue(pendingValue);
    this.selectedDate = dateFrom || new Date();
    this.mode = mode || MODES.CALENDAR;
    this.getReportData(this.buildScheduleDashboardRequest(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  onClickNewBooking() {
    const url = this.router.createUrlTree(['/schedule/create'], { queryParams: { site_id: this.sites.value } });
    window.open(url.toString(), '_blank');
  }

  onSubmit() {
    this.updateLocationAndState(this.buildScheduleDashboardRequest());
  }

  getReportData(body?: IScheduleRequestBody, page = 1) {
    body = body || this.buildScheduleDashboardRequest();
    this.getReport(body, page);
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({
      ...this.buildScheduleDashboardRequest(),
      page,
    });
  }

  getReport(request: IScheduleRequestBody, page = 1) {
    if (this.filterForm.invalid) {
      return this.filterForm.markAllAsTouched();
    }

    this.isLoading = true;

    this.scheduleService.getSchedules({ ...request, page, size: this.pageSize }).pipe(
      map(res => res.data),
      switchMap(({ Bookings, meta }) => {
        return forkJoin([
          this.mode === MODES.CALENDAR ? this.scheduleCreated$.pipe(take(1)) : of(null),
          //of({ rows: Bookings, blocks })
          of({ rows: Bookings, blocks: []})
        ])
      }),
      delay(1),
      finalize(() => this.isLoading = false),
      takeUntil(this.destroyed$)
    ).subscribe(([__, { rows, blocks }]) => {
      // this.blocks = blocks;
      if (rows && Array.isArray(rows)) {
        this.rows = rows;
        this.eventSettings = {
          ...this.eventSettings,
          dataSource: this.currentView === VIEWS.WEEK
            ? this.convertRowDataForWeekView(this.rows, this.blocks)
            : this.convertRowDataForDayView(this.rows, this.blocks),
        };
        this.numberOfRows = rows.length;

        this.employeeResources = uniqBy(rows, 'employee_id').map(item => ({
          Text: item._employee_name,
          Id: item.employee_id,
          GroupId: item.employee_id
        }));

      }
      this.page = page;
    });
  }

  onCreatedSchedule() {
    this.scheduleCreated$.next(true);
  }

  onNavigatingSchedule(args: NavigatingEventArgs) {
    if (args.action === 'date') {
      this.filterForm.patchValue({
        dateRange: [startOfWeek(args.currentDate), endOfWeek(args.currentDate)],
      });
      this.onSubmit();
    }
    if (args.action === 'view') {
      this.currentView = args.currentView;
      if (args.currentView === VIEWS.WEEK) {
        this.eventSettings = {
          ...this.eventSettings,
          dataSource: this.convertRowDataForWeekView(this.rows, this.blocks)
        }
      } else if (args.currentView === VIEWS.DAY) {
        this.eventSettings = {
          ...this.eventSettings,
          dataSource: this.convertRowDataForDayView(this.rows, this.blocks)
        }
      }
    }
  }

  onWeekChange() {
    this.onSubmit();
  }

  changeMode(mode: MODES) {
    this.mode = mode;
    this.onSubmit();
  }

  private convertRowDataForWeekView(rows: IRowData[], blocks: IRowData[]) {
    return [
      ...rows.map(row => this.convertRowToItemDataSource(row)),
      ...blocks.map(block => ({
        ...block,
        StartTime: new Date(+block.start_date),
        EndTime: this.getEndDate(block),
        IsAllDay: false,
        IsBlock: true,
      }))
    ];
  }

  private convertRowDataForDayView(rows: IRowData[], blocks: IRowData[]) {
    const blockTimes = [];
    blocks.forEach(block => {
      if (!block._blocked_staff) {
        this.employeeResources.forEach(emp => {
          blockTimes.push({
            ...block,
            employee_id: emp.Id,
            StartTime: new Date(+block.start_date),
            EndTime: this.getEndDate(block),
            IsAllDay: false,
            IsBlock: true,
          });
        });
      } else {
        block._blocked_staff.forEach(empId => {
          blockTimes.push({
            ...block,
            employee_id: empId,
            StartTime: new Date(+block.start_date),
            EndTime: this.getEndDate(block),
            IsAllDay: false,
            IsBlock: true,
          })
        });
      }
    });
    return [
      ...rows.map(row => this.convertRowToItemDataSource(row)),
      ...blockTimes
    ];
  }

  private convertRowToItemDataSource(row: IRowData) {
    return {
      ...row,
      tag_names: row.tag_names || [],
      StartTime: new Date(+row.start_date),
      EndTime: this.getEndDate(row),
      Color: BOOKING_COLORS[row.status || BOOKING_STATUS.UNSCHEDULED],
      BackgroundColor: BOOKING_BACKGROUND_COLORS[row.status || BOOKING_STATUS.UNSCHEDULED]
    }
  }

  private getEndDate(data: IRowData) {
    if (differenceInMinutes(+data.start_date, +data.end_date) < 30) {
      return addMinutes(+data.start_date, 30);
    }
    return new Date(+data.end_date);
  }

  private buildScheduleDashboardRequest(fromValue?: any): IScheduleRequestBody {
    const value = fromValue || this.filterForm.value;
    const { sites, employees, assigned_staff, technicians, status, tags, customers, search_text, dateRange } = value;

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
      sites: [sites],
      employees,
      assigned_staff,
      technicians,
      status,
      tags,
      customers,
      search_text,
    } as IScheduleRequestBody;
  }

  private updateLocationAndState(body: IScheduleRequestBody) {
    const query = this.mergeQuery(body, ['from', 'to', 'sites', 'employees', 'assigned_staff', 'technicians', 'status', 'tags', 'customers', 'search_text', 'page']);

    ['sites', 'employees', 'assigned_staff', 'technicians', 'status', 'tags', 'customers'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: { ...query, mode: this.mode } });
  }
}
