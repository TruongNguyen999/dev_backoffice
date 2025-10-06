import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ISearchMenuRequest, ISearchMenuResponse } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { PriceListService } from '@bo/core/services/data/price-list.service';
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
import { NzMessageService } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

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
    type: DATA_TYPES.STRING,
    paramName: 'status',
  })
  status: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'type',
  })
  type: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-price-list',
  templateUrl: './price-list.component.html',
  styleUrls: ['./price-list.component.scss'],
})
export class PriceListComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse<ISearchMenuResponse>,
    ISearchMenuRequest
  >
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'prices-list';
  filterForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    private header: HeaderService,
    protected employeeService: EmployeeService,
    private priceService: PriceListService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'price_list';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      status: this.state.status,
      type: this.state.type,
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
      status: formValue.status,
      type: formValue.type,
      page: formValue.page,
    };
  }

  searchParams(): any {
    return {
      search: this.state.searchText,
      page: this.state.page,
      size: 10,
    };
  }

  onDelete(id) {
    this.isLoading = true;
    this.priceService.delete(id).subscribe(res => {
      if (res && res.data) {
        this.message.success(this.transloco.translate('price_list.remove_success'));
        this.onSubmit();
      } else if (res && res.msg){
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }

  //search( request: ISearchMenuRequest): Observable<IReportResponse<ISearchMenuResponse>> {
  search(request: ISearchMenuRequest): Observable<any> {
    return this.priceService.search(request).pipe(
      map(res => {
        const priceList = res.data.priceLists || [];
        const meta = res.data.meta || {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
        };
        //priceList.unshift({ name: "price_list_common", id: this.id_empty });
        return { rows: priceList, meta: meta };
      }),
    );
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

  getStatusClass(status: string): string {
    if (!status) {
      return 'status-default';
    }

    switch (status.toLowerCase()) {
      case 'active':
        return 'status-active';
      case 'inactive':
        return 'status-inactive';
      case 'draft':
        return 'status-draft';
      case 'expired':
        return 'status-expired';
      default:
        return 'status-default';
    }
  }
}
