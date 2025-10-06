import { Component, OnDestroy, OnInit, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { SiteService } from '../../../core/services/data/site.service';
import { WarehouseService } from '../../../core/services/data/warehouse.service';
import { formatDate } from '../../../shared/utils/format-date';
import { ExportByDateItemDto, ExportByDateRequestDto, ExportByDateResponseDto } from '../../models/export-by-date.model';

@Component({
  selector: 'app-export-by-date',
  templateUrl: './export-by-date.component.html',
  styleUrls: ['./export-by-date.component.scss']
})
export class ExportByDateComponent implements OnInit, OnDestroy, AfterViewInit {
  filterForm: FormGroup;
  isLoading = false;
  isExporting = false;
  tableData: any[] = [];
  columns: any[] = [];
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  page = 1;
  
  // Sorting
  sortField = 'transaction_date';
  sortOrder = 'DESC';
  
  // Summary values
  totalExportQuantity = 0;
  totalExportValue = 0;
  
  // Options for dropdowns
  partnerTypeOptions: { label: string; value: string }[] = [];
  partnerOptions: { label: string; value: string }[] = [];
  
  // For report identification
  reportId = 'export-by-date-report';
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private siteService: SiteService,
    private warehouseService: WarehouseService,
    private message: NzMessageService,
    private transloco: TranslocoService
  ) {
    this.filterForm = this.fb.group({
      dateRange: [null],
      sites: new FormControl([]),
      warehouse: new FormControl([]),
      partnerType: [null],
      partner: [null],
      categories: new FormControl([]),
      products: new FormControl([])
    });
  }

  ngOnInit(): void {
    // Initialize date range to current month
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);
    
    // Load options for dropdowns
    this.loadPartnerTypeOptions();
    this.loadPartnerOptions();
    
    // Initialize columns
    this.columns = this.getColumns();
    
    // Load initial data
    this.onSubmit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Form control getters
  get dateRangeControl() { return this.filterForm.get('dateRange'); }
  get sitesControl() { return this.filterForm.get('sites'); }
  get warehouseControl() { return this.filterForm.get('warehouse'); }
  get partnerTypeControl() { return this.filterForm.get('partnerType'); }
  get partnerControl() { return this.filterForm.get('partner'); }
  get categoriesControl() { return this.filterForm.get('categories'); }
  get productsControl() { return this.filterForm.get('products'); }

  // Load options for dropdowns
  loadPartnerTypeOptions(): void {
    this.partnerTypeOptions = [
      { label: 'Khách hàng', value: 'CUSTOMER' },
      { label: 'Nhà cung cấp', value: 'SUPPLIER' },
      { label: 'Đối tác khác', value: 'OTHER' }
    ];
  }

  loadPartnerOptions(): void {
    this.partnerOptions = [
      { label: 'Công ty ABC', value: 'partner1' },
      { label: 'Công ty XYZ', value: 'partner2' },
      { label: 'Cửa hàng 123', value: 'partner3' }
    ];
  }

  onSubmit(): void {
    this.isLoading = true;
    this.resetSummary();
    
    const request = this.buildReportRequest();
    
    // Call the API
    this.inventoryService.getExportReportByDate(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response) => {
          this.processResponse(response);
          this.isLoading = false;
        },
        error => {
          console.error('Error fetching report data:', error);
          this.message.error(this.transloco.translate('error_loading_data'));
          this.isLoading = false;
        }
      );
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.page = page;
    this.onSubmit();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.onSubmit();
  }

  onSortChange(sortInfo: { key: string; value: string }): void {
    this.sortField = sortInfo.key;
    this.sortOrder = sortInfo.value === 'ascend' ? 'ASC' : 'DESC';
    this.onSubmit();
  }

  buildReportRequest(): ExportByDateRequestDto {
    const formValues = this.filterForm.value;
    const request: ExportByDateRequestDto = {
      page: this.currentPage,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder as 'ASC' | 'DESC',
    };

    if (formValues.warehouse && formValues.warehouse.length > 0) {
      request.warehouse_ids = formValues.warehouse;
    }
    
    // Sử dụng các thuộc tính đồng bộ với API Gateway
    if (formValues.sites && formValues.sites.length > 0) {
      request.site_ids = formValues.sites;
    }
    
    if (formValues.partnerType) {
      request.partner_type = formValues.partnerType;
    }
    
    if (formValues.partner) {
      request.partner_ids = Array.isArray(formValues.partner) ? formValues.partner : [formValues.partner];
    }

    // Thêm các tham số cho danh mục và sản phẩm
    if (formValues.categories && formValues.categories.length > 0) {
      request.category_ids = formValues.categories;
    }
    
    if (formValues.products && formValues.products.length > 0) {
      request.product_variant_ids = formValues.products.map(product => {
        return product && typeof product === 'object' && product.value ? product.value : product;
      });
    }

    if (formValues.dateRange && formValues.dateRange.length === 2) {
      request.start_date = formatDate(formValues.dateRange[0]);
      request.end_date = formatDate(formValues.dateRange[1]);
    } else {
      // Default to current month if no date range selected
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      request.start_date = formatDate(firstDay);
      request.end_date = formatDate(today);
    }

    return request;
  }

  private processResponse(response: any): void {
    if (response && response.items) {
      // Xử lý dữ liệu báo cáo
      this.tableData = this.processReportData(response.items);
      
      // Update summary values
      if (response.summary) {
        this.totalExportQuantity = response.summary.total_export_quantity || 0;
        this.totalExportValue = response.summary.total_export_value || 0;
        
        // Thêm dòng tổng cộng vào dữ liệu hiển thị
        if (this.tableData.length > 0) {
          const summaryRow = {
            id: 'summary-row',
            product_name: this.transloco.translate('total'),
            export_value: this.totalExportValue,
            isSummaryRow: true // Thêm flag để nhận biết dòng tổng cộng
          };
          this.tableData.push(summaryRow);
        }
      } else {
        this.resetSummary();
      }
      
      // Update pagination
      if (response.pagination) {
        this.totalItems = response.pagination.total || 0;
      } else {
        this.totalItems = 0;
      }
    } else {
      this.tableData = [];
      this.totalItems = 0;
      this.resetSummary();
    }
  }

  processReportData(data: any[]): any[] {
    // Process the report data for display
    return data
      .filter(item => item.export_quantity > 0) // Chỉ lấy các giao dịch xuất kho
      .map(item => ({
        id: item.id,
        product_variant_id: item.product_variant_id,
        product_code: item.product_code || '',
        product_name: item.product_name || 'Unknown Product',
        category_id: item.category_id,
        category_name: item.category_name || '',
        transaction_date: item.transaction_date,
        transaction_date_formatted: item.transaction_date_formatted || '',
        warehouse_id: item.warehouse_id,
        warehouse_name: item.warehouse_name || 'Unknown Warehouse',
        warehouse_code: item.warehouse_code || '',
        partner_id: item.partner_id,
        partner_name: item.partner_name || '',
        partner_type: item.partner_type || '',
        unit: item.unit || '',
        export_quantity: item.export_quantity || 0,
        export_value: item.export_value || 0,
        export_type: item.export_type || '',
        export_type_display: item.export_type_display || '',
        reference_code: item.reference_code || '',
        note: item.note || ''
      }));
  }
  
  resetSummary(): void {
    this.totalExportQuantity = 0;
    this.totalExportValue = 0;
  }
  
  // Template references
  @ViewChild('valueTemplate', { static: false }) valueTemplate: TemplateRef<any>;
  @ViewChild('dateTemplate', { static: false }) dateTemplate: TemplateRef<any>;

  ngAfterViewInit(): void {
    // Cập nhật các cột sau khi view đã được khởi tạo và template đã sẵn sàng
    setTimeout(() => {
      this.columns = this.getColumns();
    });
  }

  getColumns(): any[] {
    return [
      {
        title: this.transloco.translate('product_code'),
        key: 'product_code',
        width: 120
      },
      {
        title: this.transloco.translate('product_name'),
        key: 'product_name',
        width: 200
      },
      {
        title: this.transloco.translate('product_category'),
        key: 'category_name',
        width: 150
      },
      {
        title: this.transloco.translate('unit'),
        key: 'unit',
        width: 100
      },
      {
        title: this.transloco.translate('total'),
        key: 'export_value',
        width: 150,
        ...(this.valueTemplate ? { tplCell: this.valueTemplate } : {
          render: (record: any) => {
            return record.export_value ? `${record.export_value.toLocaleString('vi-VN')} VND` : '';
          }
        })
      }
    ];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    
    // Show loading indicator
    this.isExporting = true;
    
    const request = this.buildReportRequest();
    
    this.inventoryService.downloadExportReportByDate(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          // Create a download link
          const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `export-by-date-report-${new Date().getTime()}.xlsx`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          
          this.isExporting = false;
          this.message.success(this.transloco.translate('export_success'));
        },
        error => {
          console.error('Error exporting report:', error);
          this.message.error(this.transloco.translate('export_failed'));
          this.isExporting = false;
        }
      );
  }
}