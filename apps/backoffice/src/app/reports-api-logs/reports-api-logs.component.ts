import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { ApiLogsService } from '@bo/core/services/data/api-logs.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Observable } from 'rxjs';
import { IApiLogsReportParams } from '../../../../../libs/models-v1/src/lib/api-logs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  funcs: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText: string;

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
  types: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-reports-api-logs',
  templateUrl: './reports-api-logs.component.html',
  styleUrls: ['./reports-api-logs.component.scss'],
})
export class ReportsApiLogsComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IApiLogsReportParams> implements OnInit, OnDestroy {

  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'api-logs';

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get sources() {
    return this.filterForm.get('sources') as FormControl;
  }

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.no_of_rows : 0;
  }

  constructor(
    private apiLogsService: ApiLogsService,
    private fb: FormBuilder,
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
    this.headerService.title = 'api_logs.title';
    this.filterForm = this.fb.group({
      types: [this.state.types],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      funcs: this.state.funcs,
      searchText: this.state.searchText,
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  search(request): Observable<any> {
    return this.apiLogsService.getApiLogs(request);
  }

  searchParams() {
    return {
      page: this.state.page,
      size: 10,
      types: this.state.types,
      from: this.state.from,
      to: this.state.to,
      funcs: this.state.funcs,
      search_text: this.state.searchText,
    };
  }

  buildState() {
    const { dateRange, types, page, funcs, searchText } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      types,
      ...dateRangeSelected,
      page,
      funcs,
      searchText
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort(params) {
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
      fileName: this.transloco.translate('api_logs.file_name'),
      sheets: [
        {
          title: this.transloco.translate('api_logs.title'),
          sheetName: this.transloco.translate('api_logs.file_name'),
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
    return this.apiLogsService.export(request);
  }
}
