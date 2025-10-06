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
  IndustryProductGroupStatus,
  IndustryProductGroupStatusOptions,
  IProductListParams,
  ProductTypeConstants,
} from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import {
  IndustryService,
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
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { Observable, Subject } from 'rxjs';
import { finalize, map, takeUntil } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { BusinessFieldOptions } from '@bepos/models-v1';
import { saveAs } from 'file-saver';
import { IndustryModalComponent } from '../../industry-modal/industry-modal.component';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
  })
  status?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'business_field',
  })
  businessField?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search_text',
  })
  searchText = '';

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'created_from',
  })
  createdFrom?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'created_to',
  })
  createdTo?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'modified_from',
  })
  modifiedFrom?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'modified_to',
  })
  modifiedTo?: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'industry-product-group-list',
  templateUrl: './industry-product-group.component.html',
  styleUrls: ['./industry-product-group.component.scss'],
})
export class IndustryProductGroupListComponent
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
  advancedFilterForm: FormGroup;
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
  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  @ViewChild('fileInput', { static: false }) fileInput: ElementRef;

  private sortDirection: string;
  private sortField: string;
  private destroy$ = new Subject<void>();

  statuses: { key: string; label: string }[] = [];
  businessFieldOptions: { key: string; label: string }[] = [];
  selectedStatusTab: string = IndustryProductGroupStatus.INSPECTED;

  // Make enum accessible in template
  IndustryProductGroupStatus = IndustryProductGroupStatus;
  inspectedCount: number = 0;
  pendingCount: number = 0;
  showFilterModal: boolean = false;
  showAdvancedFilterModal: boolean = false;

  // Import functionality
  isImportDialogVisible: boolean = false;
  importStep: number = 1; // 1: File selection, 2: Data preview
  selectedFile: File | null = null;
  isProcessingFile: boolean = false;
  isImporting: boolean = false;

  // Import data
  rawImportData: any[] = [];
  filteredImportData: any[] = [];
  pagedImportData: any[] = [];

  // Import filters and pagination
  importSearchText: string = '';
  importBusinessFieldFilter: string = '';
  importStatusFilter: string = ''; // all, valid, invalid
  importPageIndex: number = 1;
  importPageSize: number = 10;

  // Modal body style
  modalBodyStyle = { padding: '0' };

  // Image preview
  previewImageVisible: boolean = false;
  previewImageUrl: string = '';
  previewImageIndex: number = 0;
  previewImages: string[] = [];

  // Import result dialog
  isImportResultVisible: boolean = false;
  importResult: any = null;
  importResultTab: string = 'overview'; // overview, success, errors

  // Import result filtering
  resultSearchText: string = '';
  resultBusinessFieldFilter: string = '';
  filteredResultData: any[] = [];
  pagedResultData: any[] = [];
  resultPageIndex: number = 1;
  resultPageSize: number = 10;

  // Bulk selection
  selectedItems: any[] = [];
  allItems: any[] = [];

  // Export functionality
  exporting: boolean = false;
  orderBy: string = '';
  orderDirection: String = '';

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    private modal: NzModalService,
    protected employeeService: EmployeeService,
    private industryService: IndustryService,
    private inventoryService: InventoryService,
    private siteService: SiteService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'industry_product_group';

    this.initializeOptions();
    this.initializeForm();
    this.initializeAdvancedFilterForm();
    this.setupFormSubscriptions();
    this.setupSearchDebounce();
    this.loadInitialData();
  }

  ngOnDestroy() {
    this.headerService.title = '';
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeOptions(): void {
    // Initialize status options with "All" option
    this.statuses = [
      { key: '', label: this.transloco.translate('Tất cả') },
      ...IndustryProductGroupStatusOptions.list().map(item => ({
        key: item.key,
        label: this.transloco.translate(item.label),
      }))
    ];

    // Initialize business field options with "All" option
    this.businessFieldOptions = [
      { key: '', label: this.transloco.translate('Tất cả') },
      ...BusinessFieldOptions.list().map(item => ({
        key: item.key,
        label: this.transloco.translate(item.label),
      }))
    ];
  }

  private initializeForm(): void {
    // Set default status to inspected if no status in state
    const defaultStatus = this.state.status || IndustryProductGroupStatus.INSPECTED;

    this.filterForm = this.fb.group({
      page: [this.state.page],
      status: [defaultStatus],
      searchText: [this.state.searchText],
      business_field: [this.state.businessField],
    });

    // Update state with default status if needed
    if (!this.state.status) {
      this.state.status = defaultStatus;
    }

    // Set active tab based on current status
    this.setActiveTabFromStatus(defaultStatus);

    console.log('Initial state:', this.state);
  }

  private initializeAdvancedFilterForm(): void {
    this.updateAdvancedFilterFormWithState();
  }

  private updateAdvancedFilterFormWithState(): void {
    // Convert UTC dates to local dates for display in form (no timezone conversion needed since params are now UTC)
    const createdDateRange = this.state.createdFrom && this.state.createdTo
      ? [
          new Date(this.state.createdFrom), 
          new Date(this.state.createdTo)
        ]
      : null;

    const modifiedDateRange = this.state.modifiedFrom && this.state.modifiedTo
      ? [
          new Date(this.state.modifiedFrom), 
          new Date(this.state.modifiedTo)
        ]
      : null;

    if (!this.advancedFilterForm) {
      this.advancedFilterForm = this.fb.group({
        createdDateRange: [createdDateRange],
        modifiedDateRange: [modifiedDateRange],
      });
    } else {
      this.advancedFilterForm.patchValue({
        createdDateRange: createdDateRange,
        modifiedDateRange: modifiedDateRange,
      });
    }
  }

  private setupFormSubscriptions(): void {
    // Subscribe to status changes
    this.filterForm.get('status').valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onFilterChange();
      });

    // Subscribe to business field changes
    this.filterForm.get('business_field').valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.onFilterChange();
      });
  }

  private setupSearchDebounce(): void {
    // Remove debounce setup since we only search on button click
  }

  private onFilterChange(): void {
    // Reset to first page when filters change
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  loadInitialData() {
    this.isLoading = true;

    this.search(this.searchParams()).subscribe({
      next: (res) => {
        this.reportResult = res;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading initial data:', error);
        this.reportResult = {
          rows: [],
          meta: { total: 0, page: 1, limit: 20, totalPages: 0 }
        };
        this.isLoading = false;
      }
    });
  }

  isInspected(row: any): boolean {
    return row.status === IndustryProductGroupStatus.INSPECTED;
  }

  onConfirmInspect(id: string): void {
    if (!id) {
      this.message.error(this.transloco.translate('errors.invalid_id'));
      return;
    }

    this.isLoading = true;
    this.industryService.confirmInspect(id).subscribe({
      next: (res) => {
        if (res && res.error === 0) {
          this.message.success(
            this.transloco.translate('industry_product_group.confirm_inspect_success')
          );
          this.performSearch(); // Refresh dữ liệu
        } else {
          const errorMsg = res && res.msg
            ? this.transloco.translate(res.msg)
            : this.transloco.translate('industry_product_group.confirm_inspect_failed');
          this.message.error(errorMsg);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Confirm inspect error:', error);
        this.message.error(
          this.transloco.translate('industry_product_group.confirm_inspect_failed')
        );
        this.isLoading = false;
      }
    });
  }

  onCancelInspect(id: string): void {
    if (!id) {
      this.message.error(this.transloco.translate('errors.invalid_id'));
      return;
    }

    this.isLoading = true;
    this.industryService.cancelInspect(id).subscribe({
      next: (res) => {
        if (res && res.error === 0) {
          this.message.success(
            this.transloco.translate('industry_product_group.cancel_inspect_success')
          );
          this.performSearch(); // Refresh dữ liệu
        } else {
          const errorMsg = res && res.msg
            ? this.transloco.translate(res.msg)
            : this.transloco.translate('industry_product_group.cancel_inspect_failed');
          this.message.error(errorMsg);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Cancel inspect error:', error);
        this.message.error(
          this.transloco.translate('industry_product_group.cancel_inspect_failed')
        );
        this.isLoading = false;
      }
    });
  }

  search(request): Observable<any> {
    return this.industryService.getList(request).pipe(
      map(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          // Extract list from data.list
          const rows = Array.isArray(res.data.list) ? res.data.list : [];

          // Extract stats from data.stats
          if (res.data.stats) {
            this.inspectedCount = res.data.stats.inspected || 0;
            this.pendingCount = res.data.stats.inspecting || 0;
          }

          const meta = res.meta || {
            total: rows.length,
            page: request.page || 1,
            limit: request.limit || 20,
            totalPages: Math.ceil(rows.length / (request.limit || 20)),
          };

          this.pageSize = meta.limit || this.pageSize;
          return { rows: rows, meta: meta };
        } else {
          if (res && res.msg) {
            this.message.warning(this.transloco.translate(res.msg));
          }
          return {
            rows: [],
            meta: {
              total: 0,
              page: request.page || 1,
              limit: request.limit || 20,
              totalPages: 0
            }
          };
        }
      }),
    );
  }

  searchParams(): any {
    // Get current form values or fallback to state
    const formValues = this.filterForm.value;

    // Default status to 'inspected' if not provided
    let statusValue = formValues.status || this.state.status;
    if (!statusValue || statusValue === '' || statusValue === null) {
      statusValue = IndustryProductGroupStatus.INSPECTED;
    }

    const params = {
      page: formValues.page || this.state.page || 1,
      limit: this.pageSize || 20,
      search: formValues.searchText || this.state.searchText || '',
      status: statusValue,
      business_field: formValues.business_field || this.state.businessField || null,
      created_from: this.state.createdFrom || null,
      created_to: this.state.createdTo || null,
      modified_from: this.state.modifiedFrom || null,
      modified_to: this.state.modifiedTo || null,
      ...(this.orderDirection && {
        orderBy: this.orderBy,
        orderDirection: this.orderDirection
      })
    };

    // Remove null/undefined/empty values to avoid sending empty parameters
    // But keep status even if it's the default value
    Object.keys(params).forEach(key => {
      if (key === 'status') {
        // Always keep status parameter
        return;
      }
      if (params[key] === null || params[key] === undefined || params[key] === '' || params[key] === 'null') {
        delete params[key];
      }
    });

    console.log('Search params:', params);
    return params;
  }

  onPageChange(page) {
    this.filterForm.patchValue({ page }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  onSubmit() {
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  performSearch() {
    this.isLoading = true;

    this.search(this.searchParams()).subscribe({
      next: (res) => {
        this.reportResult = res;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Search error:', error);
        this.reportResult = {
          rows: [],
          meta: { total: 0, page: 1, limit: 20, totalPages: 0 }
        };
        this.isLoading = false;
      }
    });
  }

  onSortChange(sortData: any) {
    if(sortData.direction){
      this.orderBy = sortData.key;
      this.orderDirection = sortData.direction; 
    }else {
      this.orderDirection = ''
    }
    this.performSearch();
  }

  // Clear all filters
  clearFilters(): void {
    this.filterForm.patchValue({
      searchText: '',
      status: '',
      business_field: '',
      page: 1
    });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  onCreate() {
    this.router.navigate(['create'], { relativeTo: this.route });
  }

  onEdit(row: any): void {
    if (!this.canEditItem(row)) {
      this.showPermissionDialog();
      return;
    }
    this.router.navigate(['update', row.id], { relativeTo: this.route });
  }

  onDelete(id: string): void {
    // Validate ID
    if (!id || id.trim() === '') {
      this.message.error(this.transloco.translate('errors.invalid_id'));
      return;
    }

    // Prevent multiple clicks
    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.industryService.remove(id).subscribe({
      next: (res) => {
        // Handle different response formats
        if (res && (res.error === 0 || res.success === true || res.status === 200)) {
          this.message.success(
            this.transloco.translate('industry_product_group.delete_success')
          );

          // Check if we're on the last item of the current page
          // If yes, go to previous page
          let currentItems = 0;
          if (this.reportResult && this.reportResult.rows && this.reportResult.rows.length) {
            currentItems = this.reportResult.rows.length;
          }

          if (currentItems === 1 && this.state.page > 1) {
            this.onPageChange(this.state.page - 1);
          } else {
            this.performSearch();
          }

        } else {
          // Handle API errors
          let errorMsg = this.transloco.translate('industry_product_group.delete_failed');

          if (res && res.message) {
            errorMsg = res.message;
          } else if (res && res.msg) {
            errorMsg = this.transloco.translate(res.msg);
          } else if (res && res.error_message) {
            errorMsg = res.error_message;
          }

          this.message.error(errorMsg);
        }
        this.isLoading = false;
      },
      error: (error) => {
        let errorMsg = this.transloco.translate('industry_product_group.delete_failed');
        this.message.error(errorMsg);
        this.isLoading = false;
      }
    });
  }
  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }

  getStatusLabel(status: string): string {
    return IndustryProductGroupStatusOptions.getLabelKey(status);
  }

  getParentName(parentId: string): string {
    if (!parentId) {
      return '';
    }
    // TODO: Implement logic to get parent name from parentId
    return parentId;
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== this.defaultImage) {
      img.src = this.defaultImage;
    }
  }

  // Export và Import methods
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
    // return this.industryService.downloadProductList(request);
    return null;
  }

  downloadSampleExcel(): void {
    const link = document.createElement('a');
    link.href = 'assets/sample-files/Product_Import_Template.xlsx';
    link.download = 'Sample_Import_Product.xlsx';
    link.click();
  }

  // Import Modal methods
  openImportModal(): void {
    this.isImportModalVisible = true;
    this.loadBranches();
  }

  closeImportModal(): void {
    this.isImportModalVisible = false;
    this.branchControl.reset();
    this.selectedBranch = null;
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
    // Implementation for processing Excel data
    // Add your import logic here
    this.isLoading = false;
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  // Recipe modal methods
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

  handleCloseRecipeModal() {
    this.isVisible = false;
    this.isFetchingRecipe = false;
  }

  // Print barcode methods
  onOpenPrintBarcode(row: IRowData) {
    this.isVisibleModal = true;
    this.currentRowPrint = row;
  }

  onClosePrintBarcode() {
    this.isVisibleModal = false;
    this.currentRowPrint = {};
  }

  onStatusTabChange(tab: string): void {
    this.selectedStatusTab = tab;
    // Clear selected items when switching tabs
    this.clearSelection();
    // Update filter based on selected tab
    let statusValue = '';
    if (tab === IndustryProductGroupStatus.INSPECTED) {
      statusValue = IndustryProductGroupStatus.INSPECTED;
    } else if (tab === IndustryProductGroupStatus.INSPECTING) {
      statusValue = IndustryProductGroupStatus.INSPECTING;
    }

    // Reset page to 1 when switching tabs
    this.filterForm.patchValue({ status: statusValue, page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  private setActiveTabFromStatus(status: string): void {
    // Set the active tab based on the status parameter
    if (status === IndustryProductGroupStatus.INSPECTED) {
      this.selectedStatusTab = IndustryProductGroupStatus.INSPECTED;
    } else if (status === IndustryProductGroupStatus.INSPECTING) {
      this.selectedStatusTab = IndustryProductGroupStatus.INSPECTING;
    } else {
      // Default to inspected tab if status is empty or unknown
      this.selectedStatusTab = IndustryProductGroupStatus.INSPECTED;
    }
  }

  openFilterModal(): void {
    this.showFilterModal = true;
  }

  closeFilterModal(): void {
    this.showFilterModal = false;
  }

  applyFilters(): void {
    this.closeFilterModal();
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  // Export data method
  exportData(): void {
    // Export current data to Excel
    this.onPressExport();
  }

  // Import functionality methods
  downloadTemplate(): void {
    // Create a workbook with sample data
    const wb = XLSX.utils.book_new();

    // Sample data matching the required fields
    const sampleData = [
      {
        'Mã nhóm hàng': 'NHG001',
        'Tên nhóm hàng': 'Đồ uống',
        'Lĩnh vực kinh doanh': 'Bán lẻ',
        'Mã nhóm hàng cha': '',
        'Hình ảnh': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300,https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300,https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300'
      },
      {
        'Mã nhóm hàng': 'NHG002',
        'Tên nhóm hàng': 'Nước ngọt',
        'Lĩnh vực kinh doanh': 'Bán lẻ',
        'Mã nhóm hàng cha': 'NHG001',
        'Hình ảnh': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300,https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=300'
      },
      {
        'Mã nhóm hàng': 'NHG003',
        'Tên nhóm hàng': 'Cà phê',
        'Lĩnh vực kinh doanh': 'Nhà hàng',
        'Mã nhóm hàng cha': 'NHG001',
        'Hình ảnh': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=300'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    XLSX.utils.book_append_sheet(wb, ws, 'Nhóm hàng');

    // Download the file
    XLSX.writeFile(wb, 'Mau_Import_Nhom_Hang.xlsx');
  }

  exportToExcel(): void {
    this.exporting = true;

    // Prepare filter data based on current form values and state
    const formValues = this.filterForm.value;
    const exportFilters = {
      search: formValues.searchText || this.state.searchText || '',
      business_field: formValues.business_field || this.state.businessField || '',
      status: this.selectedStatusTab || '',
      created_from: this.state.createdFrom || null,
      created_to: this.state.createdTo || null,
      modified_from: this.state.modifiedFrom || null,
      modified_to: this.state.modifiedTo || null,
    };

    // Remove null/undefined/empty values to avoid sending empty parameters
    Object.keys(exportFilters).forEach(key => {
      if (exportFilters[key] === null || exportFilters[key] === undefined || exportFilters[key] === '') {
        delete exportFilters[key];
      }
    });

    this.industryService
      .exportIndustryProductGroupToExcel(exportFilters)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.exporting = false;
        })
      )
      .subscribe(
        (blob: Blob) => {
          const fileName = `Danh_sach_nhom_hang_${new Date().toISOString().slice(0, 10)}.xlsx`;
          saveAs(blob, fileName);
          this.message.success('Xuất Excel thành công!');
        },
        (error) => {
          console.error('Error exporting to Excel:', error);
          this.message.error('Có lỗi xảy ra khi xuất Excel. Vui lòng thử lại!');
        }
      );
  }

  openImportDialog(): void {
    this.isImportDialogVisible = true;
    this.importStep = 1;
    this.resetImportData();
  }

  closeImportDialog(): void {
    this.isImportDialogVisible = false;
    this.resetImportData();
  }

  resetImportData(): void {
    this.selectedFile = null;
    this.rawImportData = [];
    this.filteredImportData = [];
    this.pagedImportData = [];
    this.importSearchText = '';
    this.importBusinessFieldFilter = '';
    this.importStatusFilter = '';
    this.importPageIndex = 1;
    this.isProcessingFile = false;
    this.isImporting = false;
    this.previewImageVisible = false;
    this.previewImageUrl = '';
    this.previewImages = [];
  }

  triggerFileInput(): void {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ];

      if (!allowedTypes.includes(file.type)) {
        this.message.error('Chỉ hỗ trợ file Excel (.xlsx, .xls)');
        return;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.message.error('File quá lớn. Kích thước tối đa là 10MB');
        return;
      }

      this.selectedFile = file;
    }
  }

  clearSelectedFile(): void {
    this.selectedFile = null;
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }


  processExcelFile(): void {
    if (!this.selectedFile) return;

    this.isProcessingFile = true;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheet];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          this.message.error('File Excel không có dữ liệu');
          this.isProcessingFile = false;
          return;
        }
        // Process and validate data
        this.rawImportData = this.processImportData(jsonData);
        this.filteredImportData = [...this.rawImportData];
        this.updatePagedData();

        this.importStep = 2;
        this.isProcessingFile = false;

      } catch (error) {
        console.error('Error processing Excel file:', error);
        this.message.error('Lỗi khi đọc file Excel');
        this.isProcessingFile = false;
      }
    };

    reader.onerror = () => {
      this.message.error('Lỗi khi đọc file');
      this.isProcessingFile = false;
    };

    reader.readAsArrayBuffer(this.selectedFile);
  }

  processImportData(jsonData: any[]): any[] {
    return jsonData.map((row, index) => {
      const item = {
        rowIndex: index + 1,
        code: this.getExcelValue(row, 'Mã nhóm hàng'),
        name: this.getExcelValue(row, 'Tên nhóm hàng'),
        business_field: this.getExcelValue(row, 'Lĩnh vực kinh doanh'),
        parent_code: this.getExcelValue(row, 'Mã nhóm hàng cha'),
        images: this.parseImages(this.getExcelValue(row, 'Hình ảnh')),
        errors: {} as Record<string, string>,
        isValid: true
      };

      console.log('Processed item:', item); // Debug log

      // Validate code (required, max 50 chars)
      if (!item.code || item.code.trim() === '') {
        item.errors.code = 'Mã nhóm hàng không được để trống';
        item.isValid = false;
      } else if (item.code.length > 50) {
        item.errors.code = 'Mã nhóm hàng không được vượt quá 50 ký tự';
        item.isValid = false;
      }

      // Validate name (required, max 255 chars)
      if (!item.name || item.name.trim() === '') {
        item.errors.name = 'Tên nhóm hàng không được để trống';
        item.isValid = false;
      } else if (item.name.length > 255) {
        item.errors.name = 'Tên nhóm hàng không được vượt quá 255 ký tự';
        item.isValid = false;
      }

      // Validate business_field (required, use name instead of key)
      if (!item.business_field || item.business_field.trim() === '') {
        item.errors.business_field = 'Lĩnh vực kinh doanh không được để trống';
        item.isValid = false;
      }

      // Validate images URLs if provided
      if (item.images && item.images.length > 0) {
        const invalidImages = item.images.filter(url => !this.isValidUrl(url));
        if (invalidImages.length > 0) {
          item.errors.images = `Đường dẫn hình ảnh không hợp lệ: ${invalidImages.join(', ')}`;
          item.isValid = false;
        }
      }

      return item;
    });
  }

  getExcelValue(row: any, columnName: string): string {
    return row[columnName] ? String(row[columnName]).trim() : '';
  }

  parseImages(imageStr: string): string[] {
    if (!imageStr || imageStr.trim() === '') return [];
    const urls = imageStr.split(',').map(url => url.trim()).filter(url => url.length > 0);
    console.log('Parsed images:', urls); // Debug log
    return urls;
  }

  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  getBusinessFieldLabel(businessField: string): string {
    return BusinessFieldOptions.getLabel(businessField) || ''; // Use name directly instead of key lookup
  }

  // Filter and search methods
  onImportSearch(): void {
    this.applyImportFilters();
  }

  onImportFilter(): void {
    this.applyImportFilters();
  }

  applyImportFilters(): void {
    let filtered = [...this.rawImportData];

    // Apply search filter
    if (this.importSearchText && this.importSearchText.trim() !== '') {
      const searchText = this.importSearchText.toLowerCase().trim();
      filtered = filtered.filter(item =>
        item.code.toLowerCase().includes(searchText) ||
        item.name.toLowerCase().includes(searchText)
      );
    }

    // Apply business field filter
    if (this.importBusinessFieldFilter && this.importBusinessFieldFilter.trim() !== '') {
      filtered = filtered.filter(item =>
        item.business_field.toLowerCase().includes(this.importBusinessFieldFilter.toLowerCase())
      );
    }

    // Apply status filter
    if (this.importStatusFilter) {
      if (this.importStatusFilter === 'valid') {
        filtered = filtered.filter(item => item.isValid);
      } else if (this.importStatusFilter === 'invalid') {
        filtered = filtered.filter(item => !item.isValid);
      }
      // 'all' - no filtering needed
    }

    this.filteredImportData = filtered;
    this.importPageIndex = 1;
    this.updatePagedData();
  }

  // Pagination methods
  onImportPageChange(pageIndex: number): void {
    this.importPageIndex = pageIndex;
    this.updatePagedData();
  }

  updatePagedData(): void {
    const startIndex = (this.importPageIndex - 1) * this.importPageSize;
    const endIndex = startIndex + this.importPageSize;
    this.pagedImportData = this.filteredImportData.slice(startIndex, endIndex);
  }

  // Action methods
  backToFileSelection(): void {
    this.importStep = 1;
  }

  hasValidData(): boolean {
    return this.rawImportData.some(item => item.isValid);
  }

  getValidDataCount(): number {
    return this.rawImportData.filter(item => item.isValid).length;
  }

  confirmImport(): void {
    const validData = this.rawImportData.filter(item => item.isValid);

    if (validData.length === 0) {
      this.message.error('Không có dữ liệu hợp lệ để import');
      return;
    }

    this.isImporting = true;

    // Map data to API format as array
    const importData = validData.map((item: any) => ({
      code: item.code,
      name: item.name,
      business_field: this.mapBusinessFieldNameToKey(item.business_field),
      parent_code: item.parent_code || null,
      images: item.images || []
    }));


    // Call API to import data (send as array)
    this.industryService.importProductGroups(importData).subscribe({
      next: (response) => {
        this.isImporting = false;

        if (response && response.error === 0) {
          // Store import result for the result dialog
          this.importResult = {
            ...response,
            successCount: response.data ? response.data.success_count : 0,
            totalAttempted: validData.length,
            errorCount: response.data && response.data.errors ? response.data.errors.length : 0
          };

          // Close import dialog and show result dialog
          this.closeImportDialog();
          this.showImportResultDialog();

          // Refresh the list
          this.performSearch();
        } else {
          const errorMsg = response && response.msg
            ? response.msg
            : 'Import thất bại';
          this.message.error(errorMsg);
        }
      },
      error: (error) => {
        console.error('Import error:', error);
        this.message.error('Có lỗi xảy ra khi import dữ liệu');
        this.isImporting = false;
      }
    });
  }

  // Image preview methods
  openImagePreview(images: string[], startIndex: number = 0): void {
    this.previewImages = images;
    this.previewImageIndex = startIndex;
    this.previewImageUrl = images[startIndex];
    this.previewImageVisible = true;

    // Force higher z-index for image preview modal
    setTimeout(() => {
      const imageModal = document.querySelector('.image-preview-modal-wrapper');
      if (imageModal) {
        (imageModal as HTMLElement).style.zIndex = '10000';
        const modal = imageModal.querySelector('.ant-modal');
        if (modal) {
          (modal as HTMLElement).style.zIndex = '10000';
        }
        const mask = imageModal.querySelector('.ant-modal-mask');
        if (mask) {
          (mask as HTMLElement).style.zIndex = '9999';
        }
      }

      // Also try to find any modal with image preview content
      const allModals = document.querySelectorAll('.ant-modal-wrap');
      allModals.forEach(modal => {
        if (modal.querySelector('.image-preview-modal')) {
          (modal as HTMLElement).style.zIndex = '10000';
        }
      });
    }, 50);
  }

  closeImagePreview(): void {
    this.previewImageVisible = false;
    this.previewImages = [];
    this.previewImageUrl = '';
    this.previewImageIndex = 0;
  }

  nextImage(): void {
    if (this.previewImageIndex < this.previewImages.length - 1) {
      this.previewImageIndex++;
      this.previewImageUrl = this.previewImages[this.previewImageIndex];
    }
  }

  prevImage(): void {
    if (this.previewImageIndex > 0) {
      this.previewImageIndex--;
      this.previewImageUrl = this.previewImages[this.previewImageIndex];
    }
  }

  getImageCountText(images: string[]): string {
    if (!images || images.length === 0) return '';
    return images.length === 1 ? '1 ảnh' : `${images.length} ảnh`;
  }

  // Get status count for filters
  getValidCount(): number {
    return this.rawImportData.filter(item => item.isValid).length;
  }

  getInvalidCount(): number {
    return this.rawImportData.filter(item => !item.isValid).length;
  }

  getTotalCount(): number {
    return this.rawImportData.length;
  }

  // Remove item from import list
  removeImportItem(index: number): void {
    if (index >= 0 && index < this.rawImportData.length) {
      this.rawImportData.splice(index, 1);

      // Re-index remaining items
      this.rawImportData.forEach((item, i) => {
        item.rowIndex = i + 1;
      });

      // Refresh filtered data and pagination
      this.applyImportFilters();

      this.message.success('Đã xóa bản ghi khỏi danh sách import');
    }
  }

  // Map business field name back to key for API
  mapBusinessFieldNameToKey(businessFieldName: string): string {
    const field = BusinessFieldOptions.list().find(f =>
      f.label.toLowerCase() === businessFieldName.toLowerCase() ||
      f.key.toLowerCase() === businessFieldName.toLowerCase()
    );

    return field ? field.key : businessFieldName;
  }

  // Import result dialog methods
  showImportResultDialog(): void {
    this.isImportResultVisible = true;
    this.importResultTab = 'overview';
    this.initializeResultFilters();
  }

  closeImportResultDialog(): void {
    this.isImportResultVisible = false;
    this.importResult = null;
    this.importResultTab = 'overview';
    // Clear result filters
    this.resultSearchText = '';
    this.resultBusinessFieldFilter = '';
    this.filteredResultData = [];
    this.pagedResultData = [];
    this.resultPageIndex = 1;
  }

  onImportResultTabChange(tab: string): void {
    this.importResultTab = tab;
  }

  getSuccessRate(): number {
    if (!this.importResult || this.importResult.totalAttempted === 0) return 0;
    return Math.round((this.importResult.successCount / this.importResult.totalAttempted) * 100);
  }

  getErrorRate(): number {
    if (!this.importResult || this.importResult.totalAttempted === 0) return 0;
    const errorCount = this.importResult.data && this.importResult.data.errors ? this.importResult.data.errors.length : 0;
    return Math.round((errorCount / this.importResult.totalAttempted) * 100);
  }

  // Import result filtering methods
  onResultSearch(): void {
    this.applyResultFilters();
  }

  onResultFilter(): void {
    this.applyResultFilters();
  }

  applyResultFilters(): void {
    if (!this.importResult && !this.importResult.data) return;

    let filtered = [...this.importResult.data];

    // Apply search filter
    if (this.resultSearchText && this.resultSearchText.trim() !== '') {
      const searchText = this.resultSearchText.toLowerCase().trim();
      filtered = filtered.filter(item =>
        item.code.toLowerCase().includes(searchText) ||
        item.name.toLowerCase().includes(searchText)
      );
    }

    // Apply business field filter
    if (this.resultBusinessFieldFilter && this.resultBusinessFieldFilter.trim() !== '') {
      filtered = filtered.filter(item =>
        this.getBusinessFieldLabel(item.business_field).toLowerCase().includes(this.resultBusinessFieldFilter.toLowerCase())
      );
    }

    this.filteredResultData = filtered;
    this.resultPageIndex = 1;
    this.updateResultPagedData();
  }

  onResultPageChange(pageIndex: number): void {
    this.resultPageIndex = pageIndex;
    this.updateResultPagedData();
  }

  updateResultPagedData(): void {
    if (!this.filteredResultData) return;
    const startIndex = (this.resultPageIndex - 1) * this.resultPageSize;
    const endIndex = startIndex + this.resultPageSize;
    this.pagedResultData = this.filteredResultData.slice(startIndex, endIndex);
  }

  initializeResultFilters(): void {
    if (this.importResult && this.importResult.data) {
      this.filteredResultData = [...this.importResult.data];
      this.updateResultPagedData();
    }
  }

  // Bulk selection methods
  isSelected(itemId: string): boolean {
    return this.selectedItems.some(item => item.id === itemId);
  }

  isAllSelected(): boolean {
    if (!this.gridDataSet || this.gridDataSet.length === 0) return false;
    const currentPageIds = this.gridDataSet.map(item => item.id);
    return currentPageIds.every(id => this.selectedItems.some(item => item.id === id));
  }

  isIndeterminate(): boolean {
    if (!this.gridDataSet || this.gridDataSet.length === 0) return false;
    const currentPageIds = this.gridDataSet.map(item => item.id);
    const selectedOnPage = currentPageIds.filter(id => this.selectedItems.some(item => item.id === id));
    return selectedOnPage.length > 0 && selectedOnPage.length < currentPageIds.length;
  }

  onSelectAll(checked: boolean): void {
    if (!this.gridDataSet) return;

    if (checked) {
      // Add all current page items to selection
      this.gridDataSet.forEach(item => {
        if (!this.selectedItems.some(selected => selected.id === item.id)) {
          this.selectedItems.push(item);
        }
      });
    } else {
      // Remove all current page items from selection
      const currentPageIds = this.gridDataSet.map(item => item.id);
      this.selectedItems = this.selectedItems.filter(item => !currentPageIds.includes(item.id));
    }
  }

  onRowSelect(item: any, checked: boolean): void {
    if (checked) {
      if (!this.selectedItems.some(selected => selected.id === item.id)) {
        this.selectedItems.push(item);
      }
    } else {
      this.selectedItems = this.selectedItems.filter(selected => selected.id !== item.id);
    }
  }

  onRowSelectionChange(row: any): void {
    // The row object contains the selected state
    this.onRowSelect(row, row.selected);
  }

  clearSelection(): void {
    this.selectedItems = [];
  }

  onBulkActionSelect(action: string): void {
    if (this.selectedItems.length === 0) {
      this.message.warning('Vui lòng chọn ít nhất một mục');
      return;
    }

    switch (action) {
      case 'delete':
        this.bulkDelete();
        break;
      case 'inspect':
        this.bulkInspect();
        break;
      case 'cancel-inspect':
        this.bulkCancelInspect();
        break;
    }
  }

  bulkDelete(): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa ${this.selectedItems.length} mục đã chọn?`,
      nzOnOk: () => {
        // Call API to delete selected items
        const deletePromises = this.selectedItems.map(item =>
          this.industryService.remove(item.id).toPromise()
        );

        Promise.all(deletePromises).then(() => {
          this.message.success('Xóa thành công');
          this.clearSelection();
          this.performSearch();
        }).catch((error) => {
          console.error('Bulk delete error:', error);
          this.message.error('Có lỗi xảy ra khi xóa');
        });
      }
    });
  }

  bulkInspect(): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận phê duyệt',
      nzContent: `Bạn có chắc chắn muốn phê duyệt ${this.selectedItems.length} mục đã chọn?`,
      nzOnOk: () => {
        // Call API to inspect selected items
        const inspectPromises = this.selectedItems.map(item =>
          this.industryService.confirmInspect(item.id).toPromise()
        );

        Promise.all(inspectPromises).then(() => {
          this.message.success('Phê duyệt thành công');
          this.clearSelection();
          this.performSearch();
        }).catch((error) => {
          console.error('Bulk inspect error:', error);
          this.message.error('Có lỗi xảy ra khi phê duyệt');
        });
      }
    });
  }

  bulkCancelInspect(): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận hủy phê duyệt',
      nzContent: `Bạn có chắc chắn muốn hủy phê duyệt ${this.selectedItems.length} mục đã chọn?`,
      nzOnOk: () => {
        // Call API to cancel inspect selected items
        const cancelPromises = this.selectedItems.map(item =>
          this.industryService.cancelInspect(item.id).toPromise()
        );

        Promise.all(cancelPromises).then(() => {
          this.message.success('Hủy phê duyệt thành công');
          this.clearSelection();
          this.performSearch();
        }).catch((error) => {
          console.error('Bulk cancel inspect error:', error);
          this.message.error('Có lỗi xảy ra khi hủy phê duyệt');
        });
      }
    });
  }

  getVisiblePages(): number[] {
    const currentPage = this.state.page;
    const totalPages = Math.ceil(this.totalRows / this.pageSize);
    const visiblePages: number[] = [];

    // Show first page
    if (currentPage > 3) {
      visiblePages.push(1);
      if (currentPage > 4) {
        visiblePages.push(-1); // Ellipsis indicator
      }
    }

    // Show pages around current page
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      visiblePages.push(i);
    }

    // Show last page
    if (currentPage < totalPages - 2) {
      if (currentPage < totalPages - 3) {
        visiblePages.push(-1); // Ellipsis indicator
      }
      visiblePages.push(totalPages);
    }

    return visiblePages.filter(page => page !== -1); // Filter out ellipsis for now
  }

  onPageSizeChange(newSize: string): void {
    this.pageSize = parseInt(newSize, 10);
    this.state.page = 1; // Reset to first page
    this.performSearch();
  }

  // Expose Math for template
  Math = Math;

  // Permission checking methods
  canEditItem(item: any): boolean {
    return true; // Allow editing all items regardless of company_id
  }

  canCreateNew(): boolean {
    return true; // Users can always create new items for their company
  }

  showPermissionDialog(): void {
    this.modal.warning({
      nzTitle: 'Không có quyền truy cập',
      nzContent: 'Bạn không có quyền chỉnh sửa dữ liệu này.',
      nzOkText: 'Đóng',
      nzOnOk: () => {
        // Stay on current page, do nothing
      }
    });
  }

  getBulkActionText(): string {
    return this.selectedStatusTab === IndustryProductGroupStatus.INSPECTED ? 'Hủy phê duyệt' : 'Phê duyệt';
  }

  onBulkAction(): void {
    if (this.selectedItems.length === 0) {
      return;
    }

    // Filter out items without valid ids and extract ids
    const validItems = this.selectedItems.filter(item => item && item.id);
    const ids = validItems.map(item => item.id);

    if (ids.length === 0) {
      this.message.warning('Không có mục hợp lệ được chọn');
      return;
    }

    if (this.selectedStatusTab === IndustryProductGroupStatus.INSPECTED) {
      // Bulk cancel inspect
      this.modal.confirm({
        nzTitle: 'Xác nhận hủy phê duyệt',
        nzContent: `Bạn có chắc chắn muốn hủy phê duyệt ${this.selectedItems.length} mục đã chọn?`,
        nzOnOk: () => {
          this.isLoading = true;
          this.industryService.bulkCancelInspect(ids).subscribe({
            next: (res) => {
              if (res && res.error === 0) {
                this.message.success('Hủy phê duyệt thành công');
                this.clearSelection();
                this.performSearch();
              } else {
                this.message.error((res && res.msg) || 'Có lỗi xảy ra khi hủy phê duyệt');
              }
            },
            error: (error) => {
              console.error('Bulk cancel inspect error:', error);
              this.message.error('Có lỗi xảy ra khi hủy phê duyệt');
            },
            complete: () => {
              this.isLoading = false;
            }
          });
        }
      });
    } else {
      // Bulk confirm inspect
      this.modal.confirm({
        nzTitle: 'Xác nhận phê duyệt',
        nzContent: `Bạn có chắc chắn muốn phê duyệt ${this.selectedItems.length} mục đã chọn?`,
        nzOnOk: () => {
          this.isLoading = true;
          this.industryService.bulkConfirmInspect(ids).subscribe({
            next: (res) => {
              if(res.warning && res.warning.count){
                this.modal.warning({
                  nzContent: IndustryModalComponent,
                  nzComponentParams: {
                    types:'group',
                    codes: res.warning.messages
                  },
                  nzOkText: 'Đóng'
                });
              }
              if (res && res.error === 0) {
                this.message.success(res.msg || 'Phê duyệt thành công');
                this.clearSelection();
                this.performSearch();
              } else {
                this.message.error((res && res.msg) || 'Có lỗi xảy ra khi phê duyệt');
              }
            },
            error: (error) => {
              console.error('Bulk confirm inspect error:', error);
              this.message.error('Có lỗi xảy ra khi phê duyệt');
            },
            complete: () => {
              this.isLoading = false;
            }
          });
        }
      });
    }
  }

  // Advanced filter modal methods
  openAdvancedFilterModal(): void {
    // Update form with current state before opening modal
    this.updateAdvancedFilterFormWithState();
    this.showAdvancedFilterModal = true;
  }

  closeAdvancedFilterModal(): void {
    this.showAdvancedFilterModal = false;
  }

  applyAdvancedFilters(): void {
    const formValues = this.advancedFilterForm.value;

    // Handle created date range
    if (formValues.createdDateRange && formValues.createdDateRange.length === 2) {
      const fromDate = formValues.createdDateRange[0];
      const toDate = formValues.createdDateRange[1];

      if (fromDate) {
        // Create new date to avoid mutating original
        const fromDateLocal = new Date(fromDate);
        // Always set seconds to 00 for start time
        fromDateLocal.setSeconds(0, 0);
        // Send as UTC time (no timezone conversion)
        this.state.createdFrom = fromDateLocal.toISOString();
      } else {
        this.state.createdFrom = null;
      }

      if (toDate) {
        // Create new date to avoid mutating original
        const toDateLocal = new Date(toDate);
        // Always set seconds to 59 for end time
        toDateLocal.setSeconds(59, 999);
        // Send as UTC time (no timezone conversion)
        this.state.createdTo = toDateLocal.toISOString();
      } else {
        this.state.createdTo = null;
      }
    } else {
      this.state.createdFrom = null;
      this.state.createdTo = null;
    }

    // Handle modified date range
    if (formValues.modifiedDateRange && formValues.modifiedDateRange.length === 2) {
      const fromDate = formValues.modifiedDateRange[0];
      const toDate = formValues.modifiedDateRange[1];

      if (fromDate) {
        // Create new date to avoid mutating original
        const fromDateLocal = new Date(fromDate);
        // Always set seconds to 00 for start time
        fromDateLocal.setSeconds(0, 0);
        // Send as UTC time (no timezone conversion)
        this.state.modifiedFrom = fromDateLocal.toISOString();
      } else {
        this.state.modifiedFrom = null;
      }

      if (toDate) {
        // Create new date to avoid mutating original
        const toDateLocal = new Date(toDate);
        // Always set seconds to 59 for end time
        toDateLocal.setSeconds(59, 999);
        // Send as UTC time (no timezone conversion)
        this.state.modifiedTo = toDateLocal.toISOString();
      } else {
        this.state.modifiedTo = null;
      }
    } else {
      this.state.modifiedFrom = null;
      this.state.modifiedTo = null;
    }

    // Reset to first page and close modal
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.closeAdvancedFilterModal();
    this.performSearch();
  }

  clearAdvancedFilters(): void {
    // Clear state
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;

    // Reset form
    this.advancedFilterForm.patchValue({
      createdDateRange: null,
      modifiedDateRange: null,
    });

    // Reset to first page and close modal
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.closeAdvancedFilterModal();
    this.performSearch();
  }

  buildState() {
    // Ensure status has a default value
    const status = this.filterForm.value.status || IndustryProductGroupStatus.INSPECTED;

    return {
      page: this.filterForm.value.page,
      status: status,
      searchText: this.filterForm.value.searchText,
      businessField: this.filterForm.value.business_field,
      createdFrom: this.state.createdFrom,
      createdTo: this.state.createdTo,
      modifiedFrom: this.state.modifiedFrom,
      modifiedTo: this.state.modifiedTo,
    };
  }

  // Active filters display methods
  hasActiveFilters(): boolean {
    return !!(this.getActiveSearchText() || 
             this.getActiveBusinessFieldName() || 
             this.getCreatedDateRangeText() || 
             this.getModifiedDateRangeText());
  }

  getActiveSearchText(): string {
    // Get from state which reflects URL query params
    const searchText = this.state.searchText;
    return searchText && searchText.trim() ? searchText.trim() : '';
  }

  getActiveBusinessFieldName(): string {
    // Get from state which reflects URL query params
    const businessFieldId = this.state.businessField;
    if (!businessFieldId) return '';
    const field = this.businessFieldOptions.find(f => f.key === businessFieldId);
    return field ? field.label : '';
  }

  getCreatedDateRangeText(): string {
    // Get from state which reflects URL query params
    const createdFrom = this.state.createdFrom;
    const createdTo = this.state.createdTo;
    if (!createdFrom || !createdTo) return '';
    const fromDate = new Date(createdFrom);
    const toDate = new Date(createdTo);
    return `${this.formatDateDisplay(fromDate)} - ${this.formatDateDisplay(toDate)}`;
  }

  getModifiedDateRangeText(): string {
    // Get from state which reflects URL query params
    const modifiedFrom = this.state.modifiedFrom;
    const modifiedTo = this.state.modifiedTo;
    if (!modifiedFrom || !modifiedTo) return '';
    const fromDate = new Date(modifiedFrom);
    const toDate = new Date(modifiedTo);
    return `${this.formatDateDisplay(fromDate)} - ${this.formatDateDisplay(toDate)}`;
  }

  private formatDateDisplay(date: Date): string {
    // Convert UTC time to GMT+7 for display
    const gmt7Time = new Date(date.getTime() + (7 * 60 * 60 * 1000));
    const day = gmt7Time.getUTCDate().toString().padStart(2, '0');
    const month = (gmt7Time.getUTCMonth() + 1).toString().padStart(2, '0');
    const year = gmt7Time.getUTCFullYear();
    const hours = gmt7Time.getUTCHours().toString().padStart(2, '0');
    const minutes = gmt7Time.getUTCMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes} ${day}/${month}/${year}`;
  }

  // Filter removal methods
  removeSearchFilter(): void {
    this.filterForm.patchValue({ searchText: '' });
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  removeBusinessFieldFilter(): void {
    this.filterForm.patchValue({ business_field: null });
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  removeCreatedDateFilter(): void {
    this.state.createdFrom = null;
    this.state.createdTo = null;
    // Update advanced filter form
    this.advancedFilterForm.patchValue({ createdDateRange: null });
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  removeModifiedDateFilter(): void {
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;
    // Update advanced filter form
    this.advancedFilterForm.patchValue({ modifiedDateRange: null });
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  resetAllFilters(): void {
    // Reset form controls
    this.filterForm.patchValue({
      searchText: '',
      business_field: null,
      page: 1
    });

    // Reset date filters
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;

    // Reset advanced filter form
    this.advancedFilterForm.patchValue({
      createdDateRange: null,
      modifiedDateRange: null,
    });

    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }
}