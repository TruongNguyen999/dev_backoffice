import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { IServiceByStaff, ACTIVITY_TYPES } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportMetadata, IExportParams } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfMonth, startOfMonth } from 'date-fns';
import { Observable } from 'rxjs';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch = true;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'assigned-staff',
  })
  assignedStaffs: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number;
}

@Component({
  selector: 'be-sales-by-staff-detail',
  templateUrl: './sales-by-staff-detail.component.html',
  styleUrls: ['./sales-by-staff-detail.component.scss'],
})
export class SalesByStaffDetailComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IServiceByStaff> implements OnInit, OnDestroy {

  readonly reportId = 'sales-by-staff-detail';
  defaultState: SearchCriteria = new SearchCriteria();
  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  SaleDetailUrl = SaleDetailUrl;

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

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'sales_by_staff';
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  exportExcel(request: IServiceByStaff & IExportParams): Observable<Blob> {
    return undefined;
  }

  exportMetadata(): IExportMetadata {
    return undefined;
  }


  search(request: IServiceByStaff): Observable<IReportResponse> {
    return this.saleService.retrieveProductByStaff(request);
  }

  searchParams(): IServiceByStaff {
    return {
      assigned_staff: this.state.assignedStaffs,
      from: this.state.from,
      to: this.state.to,
      sites: this.state.sites,
      categories: null,
      customers: null,
      page: this.state.page,
      services: null,
      size: 10,
      status: null,
      technicians: null,
      types: null,
    };
  }

  onPageChange(page) {
    this.setState({ ...this.state, page }, { search: true });
  }


}
