import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { CashMovementService } from '@bo/core/services/data/cash-movement-reports.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfToday, startOfToday } from 'date-fns';
import { startOfDay } from 'date-fns/fp';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText: string;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  employees: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  types: string[] = [];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number = +startOfToday();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfToday();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-reports-cash-movement',
  templateUrl: './reports-cash-movement.component.html',
  styleUrls: ['./reports-cash-movement.component.scss'],
})

export class ReportsCashMovementComponent extends BaseReportComponent<SearchCriteria, IReportResponse, any> implements OnInit, OnDestroy {
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'cash_movement';

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  get types() {
    return this.filterForm.get('types') as FormControl;
  }

  get employees() {
    return this.filterForm.get('employees') as FormControl;
  }

  constructor(
    private cashMovementService: CashMovementService,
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
    this.headerService.title = 'cash_movement.title';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      types: [this.state.types],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      employees: [this.state.employees],
      searchText: this.state.searchText,
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  transformSearchResponse(response) {
    return {
      ...response,
      rows: response.rows.map(row => ({
        ...row,
        amount: row.type === 'out' ? row.amount * -1 : row.amount,
        status: row.status === 'finalized' ? 'f' : row.status,
      })),
    };
  }

  search(request): Observable<any> {
    return this.cashMovementService.search(request);
  }

  searchParams() {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      types: this.state.types,
      employees: this.state.employees,
      from: this.state.from,
      to: this.state.to,
      search_text: this.state.searchText,
    };
  }

  buildState() {
    const { sites, dateRange, employees, types, page, searchText } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      sites,
      types,
      ...dateRangeSelected,
      employees,
      page,
      searchText,
    };
  }

  onPageChange(page = 1) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort(params) {
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.setState({ ...this.buildState(), page: 1 }, { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('cash_movement.file_name'),
      sheets: [
        {
          title: this.transloco.translate('cash_movement.title'),
          sheetName: this.transloco.translate('cash_movement.file_name'),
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
    return this.cashMovementService.download(request);
  }
}
