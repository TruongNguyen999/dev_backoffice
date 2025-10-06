import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {
  ISearchMenuResponse,
} from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { BrandService, ProductService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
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
import { isNonEmptyData } from '@bo/shared/utils/strings';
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
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-product-brands',
  templateUrl: './product-brands.component.html',
  styleUrls: ['./product-brands.component.scss'],
})
export class ProductBrandsComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, any>
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'product_brands';
  filterForm: FormGroup;


  isVisibleBrandForm: boolean = false;
  selectedBrand: any;

  constructor(
    private fb: FormBuilder,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private brandService: BrandService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'product_brand';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      status: this.state.status,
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
      page: 1,
    };
  }

  searchParams(): any {
    return {
      search_text: this.state.searchText,
      page: this.state.page,
      size: 10,
    };
  }

  onDelete(id) {
    this.isLoading = true;
    this.brandService.deleteBrand(id).subscribe(res => {
      if (res && res.error === 0 && isNonEmptyData(res.data)) {
        this.message.success(this.transloco.translate('product_brands.remove_success'));
        this.onSubmit();
      } else if (res && res.msg){
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }

  search(request: any): Observable<any> {
    return this.brandService.getBrands(request).pipe(
      map(res => {
        const rows = res.data.Brands || [];
        const meta = res.data.meta || {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
        };
        return { rows: rows, meta: meta };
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

  getStatusClass(status): string {
    return status ? 'status-active' : 'status-inactive';
  }

  onCreateBrand() {
    this.selectedBrand = null;
    this.isVisibleBrandForm = true;
  }
  onEditBrand(brand) {
    this.selectedBrand = brand;
    this.isVisibleBrandForm = true;
  }
  onSaveBrandSuccessfully(result: any) {
    this.isVisibleBrandForm = false;
    this.onSubmit();
  }
  onCancelBrand() {
    this.isVisibleBrandForm = false;
  }
}
