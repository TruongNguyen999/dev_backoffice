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
} from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import {
  IndustryService,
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

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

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
  selector: 'industry-unit-list',
  templateUrl: './industry-unit.component.html',
  styleUrls: ['./industry-unit.component.scss'],
})
export class IndustryUnitListComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse,
    IProductListParams
  >
  implements OnInit, OnDestroy {

  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'unit-list';
  pageSize = 20;
  isLoading = false;
  branchControl = new FormControl(null, Validators.required);
  branchList: { id: string; name: string }[] = [];
  selectedBranch: any;
  selectedFile: File | null = null;

  // Import functionality
  isImportDialogVisible: boolean = false;
  importStep: number = 1; // 1: File selection, 2: Data preview
  isProcessingFile: boolean = false;
  isImporting: boolean = false;

  // Import data
  rawImportData: any[] = [];
  filteredImportData: any[] = [];
  pagedImportData: any[] = [];

  // Import filters and pagination
  importSearchText: string = '';
  importPageIndex: number = 1;
  importPageSize: number = 10;

  // Modal body style
  modalBodyStyle = { padding: '0' };

  // Import result dialog
  isImportResultVisible: boolean = false;
  importResult: any = null;
  importResultTab: string = 'overview'; // overview, success, errors

  // Import result filtering
  resultSearchText: string = '';
  filteredResultData: any[] = [];
  pagedResultData: any[] = [];
  resultPageIndex: number = 1;
  resultPageSize: number = 10;

  // Bulk selection
  selectedItems: string[] = [];

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  @ViewChild('fileInput', { static: false }) fileInput: ElementRef;

  private sortDirection: string;
  private sortField: string;
  private destroy$ = new Subject<void>();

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
    private siteService: SiteService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'industry_unit';

    this.initializeForm();
    this.setupFormSubscriptions();
    this.setupSearchDebounce();
    this.initializeUnitForm();
    this.loadInitialData();
  }

  ngOnDestroy() {
    this.headerService.title = '';
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.filterForm = this.fb.group({
      page: [this.state.page],
      searchText: [this.state.searchText],
    });
  }

  private setupFormSubscriptions(): void {
    // No specific subscriptions needed for unit list
  }

  private setupSearchDebounce(): void {
    // Remove debounce setup since we only search on button click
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

  search(request): Observable<any> {
    return this.industryService.getUnitList(request).pipe(
      map(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          // Unit data is directly in data, not data.list
          const rows = Array.isArray(res.data) ? res.data : [];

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
    const formValues = this.filterForm.value;

    const params = {
      page: formValues.page || this.state.page || 1,
      limit: this.pageSize || 20,
      search: formValues.searchText || this.state.searchText || '',
      sort_direction: this.sortDirection || null,
      sort_field: this.sortField || null,
    };

    // Remove null/undefined/empty values
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === undefined || params[key] === '' || params[key] === 'null') {
        delete params[key];
      }
    });

    console.log('Search params:', params);
    return params;
  }

  buildState() {
    return {
      page: this.filterForm.value.page,
      searchText: this.filterForm.value.searchText,
    };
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

  onSortChange({ key, direction }) {
    this.sortDirection = direction;
    this.sortField = key;
    this.performSearch();
  }

  // Clear all filters
  clearFilters(): void {
    this.filterForm.patchValue({
      searchText: '',
      page: 1
    });
    this.setState(this.buildState(), { search: false });
    this.performSearch();
  }

  // Form dialog properties
  isFormDialogVisible: boolean = false;
  isEditMode: boolean = false;
  editingUnit: any = null;
  unitForm: FormGroup;

  private initializeUnitForm() {
    this.unitForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(255)]]
    });
  }

  onCreate() {
    this.isEditMode = false;
    this.editingUnit = null;
    this.initializeUnitForm();
    this.isFormDialogVisible = true;
  }

  onEdit(row: any): void {
    if (!this.canEditItem(row)) {
      this.showPermissionDialog();
      return;
    }
    this.isEditMode = true;
    this.editingUnit = row;
    this.initializeUnitForm();
    
    // Fill form with row data directly
    this.unitForm.patchValue({
      name: row.name || ''
    });
    
    this.isFormDialogVisible = true;
  }

  onDelete(id: string): void {
    if (!id || id.trim() === '') {
      this.message.error(this.transloco.translate('errors.invalid_id'));
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.industryService.removeUnit(id).subscribe({
      next: (res) => {
        if (res && (res.error === 0 || res.success === true || res.status === 200)) {
          this.message.success(
            this.transloco.translate('industry_unit.delete_success')
          );

          // Check if we're on the last item of the current page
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
          let errorMsg = this.transloco.translate('industry_unit.delete_failed');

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
        let errorMsg = this.transloco.translate('industry_unit.delete_failed');
        this.message.error(errorMsg);
        this.isLoading = false;
      }
    });
  }

  // Export và Import methods
  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('unit_list.filename'),
      sheets: [
        {
          title: this.transloco.translate('unit_list'),
          sheetName: this.transloco.translate('unit_list.filename'),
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
    return null;
  }

  downloadTemplate(): void {
    const wb = XLSX.utils.book_new();

    const sampleData = [
      {
        'Tên đơn vị': 'Kilogram'
      },
      {
        'Tên đơn vị': 'Lít'
      },
      {
        'Tên đơn vị': 'Cái'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    XLSX.utils.book_append_sheet(wb, ws, 'Đơn vị');

    XLSX.writeFile(wb, 'Mau_Import_Don_Vi.xlsx');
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
    this.importPageIndex = 1;
    this.isProcessingFile = false;
    this.isImporting = false;
  }

  triggerFileInput(): void {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ];

      if (!allowedTypes.includes(file.type)) {
        this.message.error('Chỉ hỗ trợ file Excel (.xlsx, .xls)');
        return;
      }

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
        name: this.getExcelValue(row, 'Tên đơn vị'),
        errors: {} as Record<string, string>,
        isValid: true
      };

      // Validate name (required, max 255 chars)
      if (!item.name || item.name.trim() === '') {
        item.errors.name = 'Tên đơn vị không được để trống';
        item.isValid = false;
      } else if (item.name.length > 255) {
        item.errors.name = 'Tên đơn vị không được vượt quá 255 ký tự';
        item.isValid = false;
      }

      return item;
    });
  }

  getExcelValue(row: any, columnName: string): string {
    return row[columnName] ? String(row[columnName]).trim() : '';
  }

  // Filter and search methods
  onImportSearch(): void {
    this.applyImportFilters();
  }

  applyImportFilters(): void {
    let filtered = [...this.rawImportData];

    if (this.importSearchText && this.importSearchText.trim() !== '') {
      const searchText = this.importSearchText.toLowerCase().trim();
      filtered = filtered.filter((item: any) =>
        item.name.toLowerCase().includes(searchText)
      );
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
    return this.rawImportData.some((item: any) => item.isValid);
  }

  getValidDataCount(): number {
    return this.rawImportData.filter((item: any) => item.isValid).length;
  }

  confirmImport(): void {
    const validData = this.rawImportData.filter((item: any) => item.isValid);

    if (validData.length === 0) {
      this.message.error('Không có dữ liệu hợp lệ để import');
      return;
    }

    this.isImporting = true;

    const importData = validData.map((item: any) => ({
      name: item.name
    }));

    this.industryService.importUnits(importData).subscribe({
      next: (response) => {
        this.isImporting = false;

        if (response && response.error === 0) {
          this.importResult = {
            ...response,
            successCount: response.data ? response.data.length : 0,
            totalAttempted: validData.length,
            errorCount: response.warning ? response.warning.count : 0
          };

          this.closeImportDialog();
          this.showImportResultDialog();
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
    this.resultSearchText = '';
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
    return Math.round((this.importResult.errorCount / this.importResult.totalAttempted) * 100);
  }

  // Import result filtering methods
  onResultSearch(): void {
    this.applyResultFilters();
  }

  applyResultFilters(): void {
    if (!this.importResult || !this.importResult.data) return;

    let filtered = [...this.importResult.data];

    if (this.resultSearchText && this.resultSearchText.trim() !== '') {
      const searchText = this.resultSearchText.toLowerCase().trim();
      filtered = filtered.filter((item: any) =>
        item.name.toLowerCase().includes(searchText)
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

  getTotalCount(): number {
    return this.rawImportData.length;
  }

  getValidCount(): number {
    return this.rawImportData.filter((item: any) => item.isValid).length;
  }

  getInvalidCount(): number {
    return this.rawImportData.filter((item: any) => !item.isValid).length;
  }

  removeImportItem(index: number): void {
    if (index >= 0 && index < this.rawImportData.length) {
      this.rawImportData.splice(index, 1);

      this.rawImportData.forEach((item: any, i: number) => {
        item.rowIndex = i + 1;
      });

      this.applyImportFilters();
      this.message.success('Đã xóa bản ghi khỏi danh sách import');
    }
  }

  // Form dialog methods
  closeFormDialog(): void {
    this.isFormDialogVisible = false;
    this.isEditMode = false;
    this.editingUnit = null;
    this.unitForm.reset();
  }

  onFormSubmit(): void {
    if (this.unitForm.invalid) {
      Object.keys(this.unitForm.controls).forEach(key => {
        const control = this.unitForm.get(key);
        if (control) {
          control.markAsDirty();
          control.updateValueAndValidity();
        }
      });
      return;
    }

    const formValue = this.unitForm.value;
    this.isLoading = true;

    const request = {
      name: formValue.name.trim()
    };

    const apiCall = this.isEditMode 
      ? this.industryService.updateUnit(this.editingUnit.id, request)
      : this.industryService.createUnit(request);

    apiCall.subscribe({
      next: (response) => {
        if (response && response.error === 0) {
          const successMessage = this.isEditMode
            ? 'industry_unit.update_success'
            : 'industry_unit.create_success';
          
          this.message.success(this.transloco.translate(successMessage));
          this.closeFormDialog();
          this.performSearch(); // Refresh list
        } else {
          const errorMessage = response && response.msg
            ? response.msg
            : (this.isEditMode ? 'industry_unit.update_failed' : 'industry_unit.create_failed');
          
          this.message.error(this.transloco.translate(errorMessage));
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Save unit error:', error);
        const errorMessage = this.isEditMode
          ? 'industry_unit.update_failed'
          : 'industry_unit.create_failed';
        
        this.message.error(this.transloco.translate(errorMessage));
        this.isLoading = false;
      }
    });
  }

  onFormReset(): void {
    if (this.isEditMode && this.editingUnit) {
      // Reset with original row data
      this.unitForm.patchValue({
        name: this.editingUnit.name || ''
      });
    } else {
      this.unitForm.reset();
    }
  }

  // Form validation helpers
  isUnitFieldInvalid(fieldName: string): boolean {
    const field = this.unitForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getUnitFieldError(fieldName: string): string {
    const field = this.unitForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.transloco.translate('industry_unit.name_required');
      }
      if (field.errors['maxlength']) {
        return this.transloco.translate('industry_unit.name_maxlength');
      }
    }
    return '';
  }

  // Bulk selection methods
  isSelected(itemId: string): boolean {
    return this.selectedItems.includes(itemId);
  }

  isAllSelected(): boolean {
    if (!this.gridDataSet || this.gridDataSet.length === 0) return false;
    const currentPageIds = this.gridDataSet.map(item => item.id);
    return currentPageIds.every(id => this.selectedItems.includes(id));
  }

  isIndeterminate(): boolean {
    if (!this.gridDataSet || this.gridDataSet.length === 0) return false;
    const currentPageIds = this.gridDataSet.map(item => item.id);
    const selectedOnPage = currentPageIds.filter(id => this.selectedItems.includes(id));
    return selectedOnPage.length > 0 && selectedOnPage.length < currentPageIds.length;
  }

  onSelectAll(checked: boolean): void {
    if (!this.gridDataSet) return;
    
    const currentPageIds = this.gridDataSet.map(item => item.id);
    
    if (checked) {
      // Add all current page items to selection
      currentPageIds.forEach(id => {
        if (!this.selectedItems.includes(id)) {
          this.selectedItems.push(id);
        }
      });
    } else {
      // Remove all current page items from selection
      this.selectedItems = this.selectedItems.filter(id => !currentPageIds.includes(id));
    }
  }

  onRowSelect(itemId: string, checked: boolean): void {
    if (checked) {
      if (!this.selectedItems.includes(itemId)) {
        this.selectedItems.push(itemId);
      }
    } else {
      const index = this.selectedItems.indexOf(itemId);
      if (index > -1) {
        this.selectedItems.splice(index, 1);
      }
    }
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
    }
  }

  bulkDelete(): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa ${this.selectedItems.length} mục đã chọn?`,
      nzOnOk: () => {
        // Call API to delete selected items
        const deletePromises = this.selectedItems.map(id => 
          this.industryService.removeUnit(id).toPromise()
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
}