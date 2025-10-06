import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ACTIVITY_TYPES } from '@bepos/models-v1';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { BeGridComponent } from '@bepos/web-ui/lib/be-grid/be-grid.component';
import { IReportResponse } from '@bo/core/models';
import { ICustomerCareActivitiesParams } from '@bo/core/models/crm';
import { AppContext } from '@bo/core/services/app-context.service';
import { CrmService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Observable } from 'rxjs';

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
  from?: number = +startOfToday();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfToday();

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  types: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  outcomes: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'next-actions',
  })
  nextActions: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText = '';

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-activity-list',
  templateUrl: './activity-list.component.html',
  styleUrls: ['./activity-list.component.scss'],
})
export class ActivityListComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, ICustomerCareActivitiesParams>
  implements OnInit, OnDestroy {

  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'crm-activities';

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get types() {
    return this.filterForm.get('types') as FormControl;
  }

  get outcomes() {
    return this.filterForm.get('outcomes') as FormControl;
  }

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.no_of_rows : 0;
  }

  constructor(
    private fb: FormBuilder,
    private crmService: CrmService,
    private headerService: HeaderService,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'customer_care_activities.title';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      types: this.state.types,
      outcomes: [this.state.outcomes],
      nextActions: [this.state.nextActions],
      searchText: this.state.searchText,
    });

    this.types.valueChanges.subscribe((value) => {
      if (value !== ACTIVITY_TYPES.CALL) {
        this.outcomes.setValue(null);
      }
    });
  }

  ngOnDestroy() {
    this.headerService.title = ''
  }

  search(request): Observable<any> {
    return this.crmService.getCustomerCareActivities(request);
  }

  searchParams(): ICustomerCareActivitiesParams {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      types: this.state.types,
      outcomes: this.state.outcomes,
      next_actions: this.state.nextActions,
      search_text: this.state.searchText,
      customers: null,
    };
  }

  buildState() {
    const { dateRange, sites, page, outcomes, types, nextActions, searchText } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      sites,
      ...dateRangeSelected,
      page,
      outcomes: outcomes,
      types: types ? [types] : [],
      nextActions,
      searchText,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('customer_care_activities.file_name'),
      sheets: [
        {
          title: this.transloco.translate('customer_care_activities.title'),
          sheetName: this.transloco.translate('customer_care_activities.file_name'),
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
    return this.crmService.downloadCustomerCareActivities(request);
  }

}
