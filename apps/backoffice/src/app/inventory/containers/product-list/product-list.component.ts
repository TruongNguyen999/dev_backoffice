import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  ACTIVITY_TYPES,
  IProductListParams,
  ProductTypeConstants,
} from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import {
  InventoryService,
  ProductService,
  SiteService,
} from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import { IRowData } from '@bo/shared/models/table';
import {
  BaseReportComponent,
  IExportCol,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import { isNonEmptyData } from '@bo/shared/utils/strings';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  categories: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  types: string[];

  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
  })
  active: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText = '';

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse,
    IProductListParams
  >
  implements OnInit, OnDestroy {
  defaultImage = '/assets/img/no-product-image.png';
  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'product-list';
  pageSize = 20;
  isVisibleModal = false;
  currentRowPrint: IRowData = {};
  recipe = null;
  isFetchingRecipe = false;
  isVisible = false;
  selectedProductName = null;
  isLoading = false;
  isImportModalVisible = false;
  branchControl = new FormControl(null, Validators.required);
  branchList: { id: string; name: string }[] = [];
  selectedBranch: any;
  selectedFile: File | null = null;
  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  @ViewChild('fileInput', { static: true }) fileInput: ElementRef;

  private sortDirection: string;
  private sortField: string;

  productTypes: { key: string; label: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    protected employeeService: EmployeeService,
    private productService: ProductService,
    private inventoryService: InventoryService,
    private siteService: SiteService,
    private router: Router,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'products_management';
    const rawList = ProductTypeConstants.list();

    this.productTypes = rawList.map(item => ({
      key: item.key,
      label: this.transloco.translate(item.label),
    }));

    this.filterForm = this.fb.group({
      sites_v1: [null],
      sites: [this.state.sites],
      page: [this.state.page],
      types: [this.state.types],
      categories: [this.state.categories],
      active: [this.state.active],
      searchText: [this.state.searchText],
    });
    this.filter();
  }

  filter() {
    this.search(this.searchParams()).subscribe(res => {
      this.reportResult = res;
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  search(request): Observable<any> {
    return this.productService.getProductList(request).pipe(
      map(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const rows = res.data.Products || [];
          const meta = res.data.meta || {
            total: 1,
            page: 1,
            limit: 20,
            totalPages: 1,
          };

          this.pageSize = meta.limit || this.pageSize;
          return { rows: rows, meta: meta };
        } else if (res && res.msg) {
          this.message.success(this.transloco.translate(res.msg));
        }
      }),
    );
  }

  onDelete(id) {
    this.isLoading = true;
    this.productService.removeProduct(id).subscribe(res => {
      if (
        res &&
        res.error === 0 &&
        isNonEmptyData(res.data) &&
        isNonEmptyData(res.data.deletedProduct)
      ) {
        this.message.success(
          this.transloco.translate('product_list.remove_success'),
        );
        this.onSubmit();
      } else if (res && res.msg) {
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }

  searchParams(): any {
    return {
      page: this.state.page,
      limit: 20,
      site_id: this.state.sites,
      type: this.state.types,
      search: this.state.searchText,
      category_id: this.state.categories,
      from_date: null,
      to_date: null,
      active: this.state.active,
      sort_direction: this.sortDirection,
      sort_field: this.sortField,
    };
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

  onSubmit() {
    this.filterForm.patchValue({
      page: 1,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSortChange({ key, direction }) {
    this.sortDirection = direction;
    this.sortField = key;
    this.onSubmit();
  }

  onCreateProduct(type: string) {
    this.router.navigate(['/inventory/products/create'], {
      queryParams: { type },
    });
  }

  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('product_list.filename'),
      sheets: [
        {
          title: this.transloco.translate('product_list'),
          sheetName: this.transloco.translate('product_list.filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request) {
    return this.productService.downloadProductList(request);
  }

  modifyRecipe(recipe) {
    return recipe.map(i => ({
      ...i,
      children: this.modifyRecipe(i.children),
      expanded: true,
    }));
  }

  onShowRecipe(row: IRowData) {
    this.isFetchingRecipe = true;
    this.isVisible = true;
    this.recipe = null;
    this.selectedProductName = null;
    this.inventoryService
      .getRecipe({ id: row.id })
      .pipe(finalize(() => (this.isFetchingRecipe = false)))
      .subscribe(recipe => {
        this.recipe = this.modifyRecipe(recipe.children);
        this.selectedProductName = recipe.title;
      });
  }

  onOpenPrintBarcode(row: IRowData) {
    this.isVisibleModal = true;
    this.currentRowPrint = row;
  }

  onClosePrintBarcode() {
    this.isVisibleModal = false;
    this.currentRowPrint = {};
  }

  handleCloseRecipeModal() {
    this.isVisible = false;
    this.isFetchingRecipe = false;
  }

  openImportModal(): void {
    this.isImportModalVisible = true;
    this.loadBranches();
  }

  closeImportModal(): void {
    this.isImportModalVisible = false;
    this.branchControl.reset();
    this.selectedBranch = null;
  }

  triggerFileInput(): void {
    if (this.branchControl.valid) {
      this.selectedBranch = this.branchList.find(
        br => br.id === this.branchControl.value,
      );
      this.fileInput.nativeElement.click();
    } else {
      this.message.error(this.transloco.translate('please_select_branch'));
    }
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0]; // Store the selected file
    if (!this.selectedFile) {
      this.message.warning(this.transloco.translate('no_file_selected'));
      this.isLoading = false;
      return;
    }
    this.message.success(this.transloco.translate('file_selected'));
    this.fileInput.nativeElement.value = ''; // Reset file input
  }

  confirmImport(): void {
    if (!this.selectedFile || !this.branchControl.valid) {
      this.message.error(
        this.transloco.translate('please_select_file_and_branch'),
      );
      return;
    }

    this.isLoading = true;
    this.isImportModalVisible = false; // Close modal after confirmation
    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const selectedSiteId = this.filterForm.get('sites_v1').value; // this.branchControl.value;

       this.processExcelData(jsonData, { id: selectedSiteId }); // Pass site_id
      } catch (err) {
        this.message.error(this.transloco.translate('error_reading_file'));
        this.isLoading = false;
      }
    };
    reader.onerror = () => {
      this.message.error(this.transloco.translate('error_reading_file'));
      this.isLoading = false;
    };
    reader.readAsArrayBuffer(this.selectedFile);
    
  }

  loadBranches(): void {
    const request = {
      search_text: '',
      type: '',
      channels: [],
    };

    this.siteService.getAllSite(request).subscribe({
      next: res => {
        const sites: any[] = res.data && res.data.Sites ? res.data.Sites : [];
        this.branchList = sites.map(site => ({
          id: site.id,
          name: site.name,
        }));
        if (this.branchList.length > 0 && !this.branchControl.value) {
          this.branchControl.setValue(this.branchList[0].id);
        } else if (!this.branchList.length) {
          this.branchControl.setValue(null);
          this.message.warning(
            this.transloco.translate('site.no_branches_available'),
          );
        }
      },
      error: () => {
        this.message.error(
          this.transloco.translate('errors.branch_load_failed'),
        );
        this.branchControl.setValue(null);
      },
    });
  }

  async processExcelData(excelData: any[], branch: any) {
    if (!excelData || excelData.length === 0) {
      this.message.warning(this.transloco.translate('empty_excel_file'));
      this.isLoading = false;
      this.selectedFile = null; // Reset file
      this.fileInput.nativeElement.value = ''; // Reset file input
      return;
    }

    let successCount = 0;
    let failedRows: { row: any; error: string }[] = [];
    let lastCreatedProductId: string | null = null;

    for (let i = 0; i < excelData.length; i++) {
      const row = excelData[i];
      let data: any = undefined;
      try {
        const productData = {
          name: row['Tên SP'] || '',
          barcode: row['mã vạch'] || '',
          category_id: row['Mã danh mục'],
          code: row['mã SP'] || '',
          label: row['nhãn SP'] || '',
          cost_price: Number(row['giá vốn']),
          sale_price: Number(row['giá bán']),
          location: row['vị trí'] || '',
          stock_quantity: Number(row['tồn kho']) || 0,
          can_group_by_sub_code:
            row['Có thể nhóm theo mã phụ'] === 1 ||
              row['Có thể nhóm theo mã phụ'] === true
              ? true
              : false,
          description: row['Mô tả'] || '',
          available_at_all_sites: row['có hiệu lực trên tả cả chi nhánh'],
          inventory_management_type: row['quản lý lo/date'] || 1,
          allow_negative_stock:
            row['Có thể bán khi tồn kho âm'] === 1 ||
              row['Cho phép tồn kho âm'] === true
              ? true
              : false,
          min_stock: Number(row['tồn kho tối thiểu']) || 0,
          max_stock: Number(row['tồn kho tối đa']) || 0,
          type: 'product',
          images: row['hình ảnh']
            ? row['hình ảnh'].split(',').map((img: string) => img.trim())
            : [],
          available_at_sites: branch.id, // Ensure array format for available_at_sites
          // unit: row['Đơn vị tính']
        };

        if (!productData.name) {
          throw new Error(
            `Thiếu trường bắt buộc: Tên sản phẩm tại dòng ${i + 1}`,
          );
        }

        data = {
          product: productData,
          product_units: [
            {
              id: '',
              name: row['Đơn vị tính'] || 'Cái',
              conversion_value: 1.0,
              sale_price: 0.0,
              can_sell_directly: true,
              is_base_unit: true,
            },
          ],
        };
        // Call importProduct with x-site-id header
        const response = await this.productService
          .importProduct(data)
          .toPromise();
        if (response && response.error === 0) {
          successCount++;
          lastCreatedProductId =
            response.data &&
              response.data.newProduct &&
              response.data.newProduct[0] &&
              response.data.newProduct[0].id
              ? response.data.newProduct[0].id
              : null;
        } else {
          throw new Error(
            response.msg || `API không trả về dữ liệu hợp lệ tại dòng ${i + 1}`,
          );
        }
      } catch (err) {
        const errorMessage = err.message || 'Lỗi không xác định';
        console.error({ row, data, error: err });
        failedRows.push({ row, error: `${errorMessage}` });
      }
    }

    let summaryMessage = '';
    if (successCount > 0) {
      summaryMessage += this.transloco.translate('import_success', {
        count: successCount,
      });
    }
    if (failedRows.length > 0) {
      if (summaryMessage) summaryMessage += '. ';
      summaryMessage += this.transloco.translate('import_failed_some', {
        count: failedRows.length,
      });
      summaryMessage +=
        ': ' + failedRows.map(failed => failed.error).join('; ');
    }

    if (summaryMessage) {
      if (failedRows.length > 0) {
        this.message.error(summaryMessage);
      } else {
        this.message.success(summaryMessage);
      }
    }

    this.filter();
    // this.onSubmit();

    if (lastCreatedProductId) {
      this.router.navigate(['/product-details', lastCreatedProductId]);
    }

    // Reset file selection and loading state
    this.isLoading = false;
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  handleImageError(event: Event): void {
    (event.target as HTMLImageElement).src = this.defaultImage;
  }
  downloadSampleExcel(): void {
    const link = document.createElement('a');
    link.href = 'assets/sample-files/Product_Import_Template.xlsx'; // đúng đường dẫn file
    link.download = 'Sample_Import_Product.xlsx';
    link.click();
  }
}
