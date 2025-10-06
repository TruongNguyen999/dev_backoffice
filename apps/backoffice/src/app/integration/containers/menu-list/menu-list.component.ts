import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ISearchMenuRequest, ISearchMenuResponse } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import {
  BaseReportComponent,
  IExportMetadata,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch? = true;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-menu-list',
  templateUrl: './menu-list.component.html',
  styleUrls: ['./menu-list.component.scss'],
})
export class MenuListComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse<ISearchMenuResponse>,
    ISearchMenuRequest
  >
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'menu-list';
  filterForm: FormGroup;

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
    this.header.title = 'integration.menu_list';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      page: this.state.page,
    });
  }

  transformSearchResponse(response: IReportResponse<ISearchMenuResponse>) {
    return {
      ...response,
      rows: response.rows.map(r => ({
        ...r,
        site: r.available_at_all_sites
          ? this.transloco.translate('all_sites')
          : (r.available_at_sites || []).map(s => s.name).join(', '),
      })),
    };
  }

  buildState() {
    const formValue = this.filterForm.value;
    return {
      searchText: formValue.searchText,
      page: formValue.page,
    };
  }

  searchParams(): ISearchMenuRequest {
    return {
      search_text: this.state.searchText,
      page: this.state.page,
      size: 10,
    };
  }

  onDelete(id) {
    this.isLoading = true;
    this.menuOrderingService.delete(id).subscribe(() => this.onSubmit());
  }

  search(
    request: ISearchMenuRequest,
  ): Observable<IReportResponse<ISearchMenuResponse>> {
    return this.menuOrderingService.search(request);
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
