import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ISearchMenuResponse } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { ProductService } from '@bo/core/services/data';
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
import { finalize, map } from 'rxjs/operators';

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
    paramName: 'page',
  })
  page = 1;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'limit',
  })
  limit = 100;
}

@Component({
  selector: 'be-stock-control',
  templateUrl: './stock-control.component.html',
  styleUrls: ['./stock-control.component.scss'],
})
export class StockControlComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, any>
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'stock-control';
  filterForm: FormGroup;

  isVisibleStockForm: boolean = false;
  formStockGroup: FormGroup;
  selectedStock: any;

  constructor(
    private fb: FormBuilder,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private productService: ProductService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'inventory.stock_control';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      page: this.state.page,
      limit: this.state.limit,
    });

    this.formStockGroup = this.fb.group({
      product_name: [{ value: null, disabled: true }],
      min_stock: [null],
      max_stock: [null],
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
      limit: formValue.limit,
    };
  }

  searchParams(): any {
    return {
      search: this.state.searchText,
      page: this.state.page,
      limit: this.state.limit,
    };
  }


  search(request: any): Observable<any> {
    return this.productService.getProductList(request).pipe(
      map(res => {
        const rows = res.data.Products || [];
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
      page: page,
    });
    this.setState(this.buildState(), { search: true  });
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

  getBaseUnit(row) {
    const baseUnit = row.product_units.find(unit => unit.is_base_unit);
    const baseUnitName = baseUnit ? baseUnit.name : null;
    return baseUnitName;
  }

  getStatusClass(row): string {
    if (row.stock_quantity < row.min_stock) return 'status-duoidinhmuc';
    else if (row.stock_quantity > row.max_stock) return 'status-vuotdinhmuc';
    else return 'status-ondinh';
  }

  getStatusName(row): string {
    if (row.stock_quantity < row.min_stock)
      return 'inventory.stock_control.status_duoidinhmuc';
    else if (row.stock_quantity > row.max_stock)
      return 'inventory.stock_control.status_vuotdinhmuc';
    else return 'inventory.stock_control.status_ondinh';
  }

  onViewStockByProduct(row) {
    // this.selectedBrand = brand;
    // this.isVisibleStockForm = true;
  }
  onUpdateStock(row: any) {
    this.isVisibleStockForm = true;
    this.selectedStock = row;
    this.formStockGroup.patchValue({
      product_name: row.name,
      min_stock: row.min_stock,
      max_stock: row.max_stock,
    });
  }
  onSaveStock() {
    if (this.formStockGroup.invalid) return;
    this.isVisibleStockForm = false;

    const formValue = this.formStockGroup.value;

    this.selectedStock = {
      ...this.selectedStock,
      min_stock: formValue.min_stock,
      max_stock: formValue.max_stock,
    };

    const {
      category_name,
      tax_name,
      tax_value,
      site,
      product_sites,
      order_supplier,
      variants,
      product_units,
      product_attributes,
      product_components,
      product_attacheds,
      ...product
    } = this.selectedStock;

    const finalPayload = {
      product: product,
      product_units: product_units,
      product_attributes: product_attributes,
      product_attacheds: product_attacheds,
      product_components: product_components,
    };

    this.productService
      .updateProduct(this.selectedStock.id, finalPayload)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data) && isNonEmptyData(res.data.updatedProduct)) {
          this.message.success(this.transloco.translate('update_success'));
          this.isVisibleStockForm = false;
          this.onSubmit();
        } else if (res && res.error && res.msg) {
          this.message.warning(this.transloco.translate(res.msg));
        }
      });
  }
  onCancelStock() {
    this.isVisibleStockForm = false;
    this.selectedStock = null;
  }
}
