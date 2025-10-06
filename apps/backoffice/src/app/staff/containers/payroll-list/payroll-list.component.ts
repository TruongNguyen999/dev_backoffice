import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { IRowData } from '@bo/shared/models/table';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from 'date-fns';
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
  search_text: string;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  commission_packages: string[] = [];

  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
  })
  active: boolean;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number = +startOfMonth(Date.now());

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfMonth(Date.now());

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-payroll-list',
  templateUrl: './payroll-list.component.html',
  styleUrls: ['./payroll-list.component.scss'],
})
export class PayrollListComponent extends BaseReportComponent<SearchCriteria, IReportResponse, any> implements OnInit, OnDestroy {

  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'payroll-list';

  isVisibleDetail = false;
  selectedRow: IRowData = {};
  recipe = null;

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  private sortDirection: string;
  private sortField: string;

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private headerService: HeaderService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  get dateRange() {
    return this.filterForm.get('dateRange');
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'staff.payroll';
    this.filterForm = this.fb.group({
      search_text: this.state.search_text,
      page: this.state.page,
      sites: [this.state.sites],
      commission_packages: [this.state.commission_packages],
      active: this.state.active,
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
    });
    this.appContext.user$.subscribe(user => {
      this.setState({
        ...this.state,
        sites: user.site_groups.map(i => i.sites[0].id),
      }, {
        search: false,
      });
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  search(request): Observable<any> {
    return this.staffService.getPayroll(request);
  }

  searchParams() {
    return {
      page: this.state.page,
      size: 10,
      search_text: this.state.search_text,
      sites: this.state.sites,
      active: this.state.active,
      from: this.state.from,
      to: this.state.to,
      commission_packages: this.state.commission_packages,
      sort_direction: this.sortDirection,
      sort_field: this.sortField,
    };
  }

  onDetail(row) {
    this.isVisibleDetail = true;
    this.selectedRow = row;
  }

  onExitDetail() {
    this.isVisibleDetail = false;
    this.selectedRow = {};
  }

  buildState() {
    const { dateRange, sites, page, commission_packages, search_text, active } = this.filterForm.value;

    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      sites,
      ...dateRangeSelected,
      page,
      commission_packages,
      search_text,
      active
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

  onSortChange({ key, direction }) {
    this.sortDirection = direction;
    this.sortField = key;
    this.onSubmit();
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('payroll.filename'),
      sheets: [
        {
          title: this.transloco.translate('staff.payroll'),
          sheetName: this.transloco.translate('payroll.filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request): Observable<any> {
    return this.staffService.getDownloadPayroll(request);
  }

  modifyRecipe(recipe) {
    return recipe.map(i => ({ ...i, children: this.modifyRecipe(i.children), expanded: true }));
  }
}
