import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ACTIVITY_TYPES, IServiceByStaff } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { SaleService } from '@bo/core/services/data/sale.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ITableColumn } from '@bo/shared/models/table';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from 'date-fns';
import { Observable, Subject } from 'rxjs';
import { SaleDetailUrl } from '../../constants/router-links';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  categories: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  services: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  customers: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'assigned_staff',
  })
  assignedStaffs: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  technicians: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  types: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  status: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number = +startOfMonth(Date.now());

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfMonth(Date.now());
}

@Component({
  selector: 'be-service-by-staff',
  templateUrl: './service-by-staff.component.html',
  styleUrls: ['./service-by-staff.component.scss'],
})
export class ServiceByStaffComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IServiceByStaff> implements OnInit, OnDestroy {

  readonly reportId = REPORT_IDS.SERVICE_BY_STAFF;
  SaleDetailUrl = SaleDetailUrl;
  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  destroyed$ = new Subject<void>();
  page = 1;
  allColumns: ITableColumn[] = [];

  constructor(
    private fb: FormBuilder,
    private saleService: SaleService,
    private header: HeaderService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }


  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'service_by_staff';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      categories: [this.state.categories],
      services: [this.state.services],
      customers: [this.state.customers],
      assignedStaffs: [this.state.assignedStaffs],
      technicians: [this.state.technicians],
      types: [this.state.types],
      status: [this.state.status],
      page: this.state.page,
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
    });
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  search(request): Observable<any> {
    return this.saleService.retrieveProductByStaff(request);
  }

  searchParams() {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      categories: this.state.categories,
      services: this.state.services,
      customers: this.state.customers,
      technicians: this.state.technicians,
      assigned_staff: this.state.assignedStaffs,
      types: this.state.types,
      status: this.state.status,
    };
  }

  buildState() {
    const { dateRange, ...rest } = this.filterForm.value;

    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      ...rest,
      ...dateRangeSelected,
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
      fileName: this.transloco.translate('service_by_staff.filename'),
      sheets: [
        {
          title: this.transloco.translate('service_by_staff'),
          sheetName: this.transloco.translate('service_by_staff.filename'),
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
    return this.saleService.downloadServiceByStaff(request);
  }
}
