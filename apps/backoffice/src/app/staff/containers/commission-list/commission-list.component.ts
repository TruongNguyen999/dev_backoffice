import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IProductListParams } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportMetadata, IExportParams } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch = true;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-commission-list',
  templateUrl: './commission-list.component.html',
  styleUrls: ['./commission-list.component.scss'],
})
export class CommissionListComponent extends BaseReportComponent<SearchCriteria, IReportResponse, any> implements OnInit, OnDestroy {
  reportId = 'commission-list';
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private staffService: StaffService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'commission_list';
    this.filterForm = this.fb.group({
      page: this.state.page,
    });
    this.transloco.events$.subscribe(
      (_) => {
        this.setState(this.state);
      },
    );
  }

  transformSearchResponse(response) {
    response.rows = response.rows.map(item => {
      const row = item;
      row.apply_on = ['apply_on_categories', 'apply_on_services', 'apply_on_products', 'apply_on_packages', 'apply_on_combos']
        .filter(i => item[i])
        .map(i => this.transloco.translate(`commission.${i}`))
        .join('/');
      return row;
    });
    return response;
  }

  search(request): Observable<any> {
    return this.staffService.getCommissionList(request);
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  buildState() {
    return {
      ...this.filterForm.value,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  exportExcel(request: IProductListParams & IExportParams): Observable<Blob> {
    throw new Error('Method not implemented.');
  }

  exportMetadata(): IExportMetadata {
    throw new Error('Method not implemented.');
  }

  searchParams() {
    return {
      page: this.state.page,
    };
  }

}
