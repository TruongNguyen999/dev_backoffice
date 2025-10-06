import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportMetadata } from '@bo/shared/report-state-management/base-report';
import { apiDateFormat } from '@bo/staff/constants/date';
import { TranslocoService } from '@ngneat/transloco';
import { eachDayOfInterval, endOfWeek, format, startOfDay, startOfWeek } from 'date-fns';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
  })
  site: string;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  employees: string[] = null;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  date: number = +new Date();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}


@Component({
  selector: 'be-working-hours',
  templateUrl: './working-hours.component.html',
  styleUrls: ['./working-hours.component.scss'],
})
export class WorkingHoursComponent extends BaseReportComponent<SearchCriteria, any, any> implements OnInit {
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  columns = [];
  reportId = 'working-hours';

  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    private staffService: StaffService,
    private cd: ChangeDetectorRef,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  get site() {
    return this.filterForm.get('site');
  }

  get date() {
    return this.filterForm.get('date');
  }

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.noOfRows : 0;
  }

  calendarStartFromSunday = false;

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'staff.working_hours';

    this.filterForm = this.fb.group({
      site: [this.state.site, Validators.required],
      employees: [this.state.employees],
      date: [startOfDay(this.state.date), Validators.required],
      page: this.state.page,
    });

    this.date.valueChanges.subscribe(selectedDate => {

    });

    this.appContext.companySettings$.subscribe(setting => {
      console.log('WorkingHoursComponent CompanySettings setting=',setting);
      if(setting){
        this.calendarStartFromSunday = setting.calendar_first_day_is_sunday;
        this.setColumns({
          start: startOfWeek(this.state.date, {
            weekStartsOn: setting.calendar_first_day_is_sunday ? 0 : 1,
          }),
          end: endOfWeek(this.state.date, {
            weekStartsOn: setting.calendar_first_day_is_sunday ? 0 : 1,
          }),
        });
      }
    });
  }

  search(req): Observable<any> {
    return this.staffService.getWorkingHours(req);
  }

  exportExcel(req) {
    return undefined;
  }

  exportMetadata(): IExportMetadata {
    return undefined;
  }

  searchParams() {
    const startDate = startOfWeek(this.state.date);
    const endDate = endOfWeek(this.state.date);
    return {
      page: this.state.page,
      size: 100_000,
      sites: [this.state.site],
      employees: this.state.employees,
      start_date: this.state.date
        ? format(new Date(startDate), apiDateFormat)
        : null,
      end_date: this.state.date
        ? format(new Date(endDate), apiDateFormat)
        : null,
    };
  }

  onSubmit() {
    this.filterForm.markAllAsTouched();
    if (!this.filterForm.valid) return;

    this.setState(this.filterForm.value);

    this.setColumns({
      start: startOfWeek(this.state.date, {
        weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
      }),
      end: endOfWeek(this.state.date, {
        weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
      }),
    });
  }

  onAdjustWeek({ start, end }) {
    this.filterForm.patchValue({
      date: start,
    });
    this.setColumns({ start, end });
    this.onSubmit();
  }

  setColumns({ start, end }) {
    const weekDays = eachDayOfInterval({
      start,
      end,
    });
    this.columns = weekDays.map(item => ({
      key: format(item, apiDateFormat),
      header: item,
      date: item,
    }));
  }

  onPageChange(page = 1) {
    this.filterForm.patchValue({
      page,
    });
    this.onSubmit();
  }
}
