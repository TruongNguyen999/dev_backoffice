import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ISearchMenuResponse } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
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
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { ProductService } from '@bo/core/services/data/product.service';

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
  selector: 'be-product-categories',
  templateUrl: './product-categories.component.html',
  styleUrls: ['./product-categories.component.scss'],
})
export class ProductCategoriesComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, any>
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'product_categories';
  filterForm: FormGroup;
  pageSize = 20;

  @ViewChild('fileInput', { static: true }) fileInput: ElementRef;
  isVisibleCategoryForm: boolean = false;
  selectedCategory: any;

  constructor(
    private fb: FormBuilder,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private productService: ProductService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'product_categories.title';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      // status: this.state.status,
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
      page: this.state.page,
      limit: this.state.limit,
    };
  }

  searchParams(): any {
    return {
      search: this.state.searchText,
      page: this.state.page,
      limit: this.state.limit,
    };
  }

  onDelete(id) {
    this.isLoading = true;
    this.productService.removeProductCategories(id).subscribe(res => {
      if (res && res.error === 0 && isNonEmptyData(res.data)) {
        this.message.success(
          this.transloco.translate('product_categories.remove_success'),
        );
        this.onSubmit();
      } else if (res && res.msg) {
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }

  search(request: any): Observable<any> {
    return this.productService.getProductCategories(request).pipe(
      map(res => {
        const priceList = res.data.ProductCategories || [];
        const meta = res.data.meta || {
          total: 1,
          page: 1,
          limit: 100,
        };

        this.pageSize = meta.limit || this.pageSize;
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

  getStatusClass(status): string {
    return status ? 'status-active' : 'status-inactive';
  }

  onCreateCategory() {
    this.selectedCategory = null;
    this.isVisibleCategoryForm = true;
  }
  onEditCategory(category) {
    this.selectedCategory = category;
    this.isVisibleCategoryForm = true;
  }
  onSaveCategorySuccessfully(result: any) {
    this.isVisibleCategoryForm = false;
    this.onSubmit();
  }
  onCancelCategory() {
    this.isVisibleCategoryForm = false;
  }
  importExcel() {
    this.fileInput.nativeElement.click();
  }
  downloadSampleExcel(): void {
    const link = document.createElement('a');
    link.href = 'assets/sample-files/Category_Import_Template - Retail.xlsx';
    link.download = 'Sample_Import_Product_Category.xlsx';
    link.click();
  }
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    this.isLoading = true;
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheet];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      this.processExcelData(jsonData);
    };
    reader.onerror = () => {
      this.message.error(this.transloco.translate('error_reading_file'));
      this.isLoading = false;
    };
    reader.readAsArrayBuffer(file);

    this.fileInput.nativeElement.value = '';
  }

  processExcelData(excelData: any[]) {
    if (!excelData || excelData.length === 0) {
      this.message.warning(this.transloco.translate('empty_excel_file'));
      this.isLoading = false;
      return;
    }

    const requests = excelData.map(row => {
      const data = {
        code: row['Mã danh mục'] || '',
        name: row['Tên danh mục'] || '',
        parent_code: row['Mã danh mục cha'] || null,
        active:
          row['Trạng thái hoạt động'] === 1 ||
            row['Trạng thái hoạt động'] === true
            ? 1
            : 0,
        available_at_all_sites: 1,
      };

      if (!data.code || !data.name) {
        throw new Error(
          `Dữ liệu không hợp lệ tại dòng: ${JSON.stringify(row)}`,
        );
      }

      return this.productService
        .createProductCategories(data)
        .toPromise()
        .catch(err => {
          console.error('Lỗi API cho dòng:', data, err);
          throw err;
        });
    });

    Promise.all(requests)
      .then(responses => {
        const successCount = responses.filter(res => {
          // Kiểm tra an toàn mà không dùng optional chaining
          if (res && res.data && res.data.newProductCategory) {
            return true;
          }
          return false;
        }).length;
        const failedCount = responses.length - successCount;
        if (successCount > 0) {
          this.message.success(
            this.transloco.translate('import_success', { count: successCount }),
          );
        }
        if (failedCount > 0) {
          this.message.warning(
            this.transloco.translate('import_failed_some', {
              count: failedCount,
            }),
          );
        }
        this.router.navigateByUrl('/inventory/product-categories');
      })
      .catch(error => {
        this.message.error(this.transloco.translate('import_failed'));
        console.error('Import error:', error);
      })
      .finally(() => {
        this.isLoading = false;
      });
  }
}
