import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ISearchMenuSiteRequest, ISearchMenuSiteResponse } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { BaseReportComponent, IExportMetadata } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch = true;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
    paramName: 'site-ids',
  })
  siteIds: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}


@Component({
  selector: 'be-menu-configuration',
  templateUrl: './menu-configuration.component.html',
  styleUrls: ['./menu-configuration.component.scss'],
})
export class MenuConfigurationComponent extends BaseReportComponent<SearchCriteria, IReportResponse<ISearchMenuSiteResponse>, ISearchMenuSiteRequest> implements OnInit, OnDestroy {

  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'menu-configuration';
  filterForm: FormGroup;
  isVisibleSiteConfiguration = false;
  selectedSite: ISearchMenuSiteResponse = {
    id: null, name: null, menus: [], online_tax: { name: '', rate: 0 }, location: {
      city_code: null,
      l: [],
    },
  };

  constructor(
    private fb: FormBuilder,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private menuOrderingService: MenuOrderingService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'integration.menu_configuration';
    this.filterForm = this.fb.group({
      siteIds: this.state.siteIds,
      page: this.state.page,
    });
  }

  buildState(): SearchCriteria {
    const formValue = this.filterForm.value;
    return {
      siteIds: formValue.siteIds,
      page: formValue.page,
      autoSearch: true,
    };
  }

  searchParams(): ISearchMenuSiteRequest {
    return {
      sites: this.state.siteIds,
      page: this.state.page,
      size: 10,
    };
  }

  search(request: ISearchMenuSiteRequest): Observable<IReportResponse<ISearchMenuSiteResponse>> {
    return this.menuOrderingService.searchSiteMenu(request);
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPageChange(page: number) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onConfig(value: ISearchMenuSiteResponse) {
    this.selectedSite = value;
    this.isVisibleSiteConfiguration = true;
  }

  onConfigMenuSuccess() {
    this.onSubmit();
  }

  onAfterCloseMenuSiteConfigDialog() {
    this.selectedSite = {
      name: null,
      menus: [],
      id: null,
      online_tax: { name: '', rate: 0 },
      location: {
        city_code: null,
        l: [],
      },
    };
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  exportExcel(request: any): Observable<Blob> {
    return undefined;
  }

  exportMetadata(): IExportMetadata {
    return undefined;
  }

}
