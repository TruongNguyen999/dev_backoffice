import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IReminderReportParams } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { BookingService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, startOfDay } from 'date-fns';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';


class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number;

  @StateProperty({
    type: DATA_TYPES.STRING,
  })
  name: string;

  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
  })
  active: boolean;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-reminder-list',
  templateUrl: './reminder-list.component.html',
  styleUrls: ['./reminder-list.component.scss'],
})
export class ReminderListComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IReminderReportParams>
  implements OnInit, OnDestroy {

  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'reminder-lít';

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  // get gridDataSet() {
  //   return this.reportResult ? this.reportResult.rows : [];
  // }

  // get totalRows() {
  //   return this.reportResult ? this.reportResult.meta.no_of_rows : 0;
  // }

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    private bookingService: BookingService,
    private message: NzMessageService,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'schedule.reminder';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      name: this.state.name,
      active: this.state.active,
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  onDeactivateReminder(reminder) {
    this.isLoading = true;
    reminder.active = false;
    this.bookingService.updateReminder(reminder.id, reminder)
      .subscribe(() => {
        this.message.success(this.transloco.translate('update_success'));
        this.setState(this.state);
      }, () => {
        this.message.error(this.transloco.translate('update_failed'));
      });
  }

  onActiveReminder(reminder) {
    this.isLoading = true;
    reminder.active = true;
    this.bookingService.updateReminder(reminder.id, reminder)
      .subscribe(() => {
        this.message.success(this.transloco.translate('update_success'));
        this.setState(this.state);
      }, () => {
        this.message.error(this.transloco.translate('update_failed'));
      });
  }

  transformSearchResponse(response) {
    return {
      ...response,
      rows: response.rows.map(r => ({
        ...r,
        time_shifts: r.time_shifts.map(t => `${t.duration} ${this.transloco.translate(`schedule.${t.type}`)}`),
      })),
    };
  }

  search(request): Observable<any> {
    return this.bookingService.getReminders(request).pipe(
      map(res => {
        const records = res.data.BookingRemind || [];
        return {
          rows : records,
          meta: res.data.meta || {total: records.length, page: 1, totalRows: records.length}
        };
      })
    );
  }

  searchParams(): IReminderReportParams {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      search_text: this.state.name,
      active: this.state.active,
      channels: [],
    };
  }

  buildState() {
    const { dateRange, sites, page, name, active } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      sites,
      ...dateRangeSelected,
      page,
      name,
      active,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort(params) {
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('review.file_name'),
      sheets: [
        {
          title: this.transloco.translate('review.title'),
          sheetName: this.transloco.translate('review.file_name'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request) {
    return null;
  }

}
