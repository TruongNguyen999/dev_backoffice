import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { AppContext } from '../../../core/services/app-context.service';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { HeaderService } from '../../../core/services/header.service';
import { saveAs } from 'file-saver';
import { formatDate } from '../../../shared/utils/format-date';
import { 
  DetailedImportExportRequestDto, 
  DetailedImportExportItemDto, 
  DetailedImportExportResponseDto 
} from '../../../reports-inventory/models/detailed-import-export.model';
import { ProductService } from '../../../core/services/data/product.service';
import { IApiResponse } from '@bo/core/models';
import { SiteService } from '../../../core/services/data/site.service';

@Component({
  selector: 'app-detailed-import-export',
  templateUrl: './detailed-import-export.component.html',
  styleUrls: ['./detailed-import-export.component.scss']
})
export class DetailedImportExportComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  filterForm: FormGroup;
  tableData = [];
  isLoading = false;
  isExporting = false;
  
  totalImportValue = 0;
  totalExportValue = 0;
  totalImportQuantity = 0;
  totalExportQuantity = 0;
  changeInQuantity = 0;
  changeInValue = 0;
  
  columns = [];
  reportId = 'detailed-import-export-report';
  pageSize = 10;
  page = 1;
  
  sortField = 'transaction_date';
  sortOrder: 'ASC' | 'DESC' = 'DESC';
  
  totalItems = 0;
  currentPage = 1;

  siteOptions: { label: string; value: string }[] = [];
  categoryOptions: { label: string; value: string }[] = [];
  warehouseOptions: { label: string; value: string }[] = [];
  transactionCategoryOptions: { label: string; value: string }[] = [
    { label: 'Nhập kho', value: 'receipt' },
    { label: 'Xuất kho', value: 'issue' }
  ];
  transactionTypeOptions: { label: string; value: string }[] = [
    { label: 'Bán hàng', value: 'sale_order' },
    { label: 'Trả hàng', value: 'sale_return' },
    { label: 'Khách hủy', value: 'sale_cancel' },
    { label: 'Chuyển kho nội bộ', value: 'stock_transfer_internal' },
    { label: 'Chuyển kho liên cửa hàng', value: 'stock_transfer' },
    { label: 'Nhập hàng', value: 'stock_receipt' },
    { label: 'Xuất trả NCC', value: 'stock_issue_supplier' },
    { label: 'Xuất hủy', value: 'stock_issue' },
    { label: 'Kiểm kho', value: 'stock_check' }
  ];

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private headerService: HeaderService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private productService: ProductService,
    private siteService: SiteService
  ) {
    this.filterForm = this.fb.group({
      products: [null],
      sites: [null],
      warehouses: [null],
      categories: [null],
      dateRange: [null],
      transactionType: [null],
      transactionCategory: [null]
    });
  }

  ngOnInit(): void {
    const title = this.transloco.translate('detailed_import_export_report');
    this.headerService.setTitle(title);
    
    this.columns = this.getColumns();
    
    this.loadSiteOptions();
    this.loadCategoryOptions();
    this.loadWarehouseOptions();
    
    this.page = 1;
    this.pageSize = 10;
    this.sortField = 'transaction_date';
    this.sortOrder = 'DESC';
    
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);
    
    this.onSubmit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }
  
  get warehouses(): FormControl {
    return this.filterForm.get('warehouses') as FormControl;
  }
  
  get transactionCategory(): FormControl {
    return this.filterForm.get('transactionCategory') as FormControl;
  }
  
  get transactionType(): FormControl {
    return this.filterForm.get('transactionType') as FormControl;
  }

  loadSiteOptions(): void {

    this.appContext.companyId$
      .pipe(
        switchMap(companyId => this.siteService.getSitesByCompany(companyId)),
        takeUntil(this.destroy$)
      )
      .subscribe(
        (sites) => {
          if (sites && sites.length > 0) {
            this.siteOptions = sites.map(site => ({
              label: site.name,
              value: site.id
            }));
          } else {
            this.siteOptions = [];
          }
        },
        (error) => {
          console.error('Error loading sites:', error);
          this.siteOptions = [];
        }
      );
  }

  loadCategoryOptions(): void {

    this.inventoryService.getOptionGroups()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response) => {
          if (response && response.rows) {
            const categories = response.rows.map(category => ({
              label: category._name,
              value: category._id
            }));
            this.categoryOptions = [
              { label: this.transloco.translate('all_categories'), value: null },
              ...categories
            ];
          }
        },
        (error) => {
          console.error('Error loading categories:', error);
          this.categoryOptions = [{ label: this.transloco.translate('all_categories'), value: null }];
        }
      );
  }

  loadWarehouseOptions(): void {

    this.inventoryService.getWarehouses()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response) => {
          if (response && response.data && Array.isArray(response.data)) {
            const warehouses = response.data.map(warehouse => ({
              label: warehouse.name,
              value: warehouse.id
            }));
            this.warehouseOptions = [
              { label: this.transloco.translate('select_warehouse'), value: null },
              ...warehouses
            ];
          }
        },
        (error) => {
          console.error('Error loading warehouses:', error);
          this.warehouseOptions = [{ label: this.transloco.translate('select_warehouse'), value: null }];
        }
      );
  }

  onSubmit(): void {
    if (this.isLoading) return;
    this.isLoading = true;
    
    const request = this.buildInventoryReportRequest();
    
    console.debug('Detailed import export report request:', request);
    
    this.inventoryService
      .getStockTransactionsReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: DetailedImportExportResponseDto) => {
          this.isLoading = false;
          console.debug('Detailed import export report response:', response);
          
          if (response && response.items && response.items.length > 0) {
            this.tableData = this.processReportData(response.items);
            this.reportId = 'detailed-import-export-report';
            
            if (response.summary) {
              this.totalImportValue = response.summary.total_import_value || 0;
              this.totalExportValue = response.summary.total_export_value || 0;
              this.totalImportQuantity = response.summary.total_import_quantity || 0;
              this.totalExportQuantity = response.summary.total_export_quantity || 0;
              this.changeInQuantity = this.totalImportQuantity - this.totalExportQuantity;
              this.changeInValue = this.totalImportValue - this.totalExportValue;
            } else {
              this.calculateSummary();
            }
            
            if (response.pagination) {
              this.totalItems = response.pagination.total || 0;
              this.currentPage = response.pagination.page || 1;
              this.pageSize = response.pagination.limit || 10;
            } else {
              this.totalItems = this.tableData.length;
              this.currentPage = 1;
            }
          } else {
            this.tableData = [];
            this.resetSummary();
            this.currentPage = 1;
            this.page = 1;
            this.totalItems = 0;
          }
        },
        error => {
          this.isLoading = false;
          this.tableData = [];
          this.resetSummary();
          this.currentPage = 1;
          this.page = 1;
          this.totalItems = 0;
          this.message.error(this.transloco.translate('load_data_failed'));
          console.error('Error loading report:', error);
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
    this.page = 1; // Reset về trang đầu tiên khi thay đổi kích thước trang
    this.onSubmit();
  }
  
  onSortChange(sort: { key: string; value: string }): void {
    this.sortField = sort.key;
    this.sortOrder = sort.value === 'ascend' ? 'ASC' : 'DESC';
    this.onSubmit();
  }

  buildInventoryReportRequest(): DetailedImportExportRequestDto {
    const formValues = this.filterForm.value;
    const request: DetailedImportExportRequestDto = {
      page: this.page,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder
    };

    if (formValues.products) {
      if (Array.isArray(formValues.products)) {
        request.product_variant_ids = formValues.products.map(product => {
          return product && typeof product === 'object' && product.value ? product.value : product;
        });
      } else if (formValues.products && formValues.products.value) {
        request.product_variant_ids = [formValues.products.value];
      }
    }

    if (formValues.sites) {
      request.site_ids = Array.isArray(formValues.sites) ? formValues.sites : [formValues.sites];
    }

    if (formValues.categories) {
      request.category_ids = formValues.categories;
    }
    
    if (formValues.warehouses && formValues.warehouses.length) {
      request.warehouse_ids = formValues.warehouses;
    }
    
    if (formValues.transactionCategory) {
      request.transaction_category = formValues.transactionCategory;
    }
    
    if (formValues.transactionType) {
      request.transaction_type = formValues.transactionType;
    }

    if (formValues.dateRange && formValues.dateRange.length === 2) {
      request.start_date = formatDate(formValues.dateRange[0]);
      request.end_date = formatDate(formValues.dateRange[1]);
    } else {
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      request.start_date = formatDate(firstDay);
      request.end_date = formatDate(today);
    }

    return request;
  }

  processReportData(data: DetailedImportExportItemDto[]): any[] {
    return data.map((item) => {
      let transactionTypeDisplay = item.transaction_type_display;
      if (!transactionTypeDisplay) {
        switch (item.transaction_type) {
          case 'purchase':
            transactionTypeDisplay = this.transloco.translate('purchase');
            break;
          case 'sale':
            transactionTypeDisplay = this.transloco.translate('sale');
            break;
          case 'adjustment':
            transactionTypeDisplay = this.transloco.translate('adjustment');
            break;
          case 'transfer':
            transactionTypeDisplay = this.transloco.translate('transfer');
            break;
          default:
            transactionTypeDisplay = item.transaction_type || '';
        }
      }
      
      const inValue = (item.in_quantity || 0) * (item.unit_price || 0);
      const outValue = (item.out_quantity || 0) * (item.unit_price || 0);
      
      return {
        ...item,
        product_name: item.product_name || 'Unknown Product',
        product_code: item.product_code || '',
        warehouse_name: item.warehouse_name || 'Unknown Warehouse',
        warehouse_code: item.warehouse_code || '',
        to_warehouse_code: item.to_warehouse_code || '',
        supplier_code: item.supplier_code || '',
        transaction_type_display: transactionTypeDisplay,
        transaction_date_formatted: item.transaction_date_formatted || formatDate(new Date(item.transaction_date)),
        in_quantity: item.in_quantity || 0,
        out_quantity: item.out_quantity || 0,
        unit_price: item.unit_price || 0,
        in_value: inValue,
        out_value: outValue,
        unit: item.unit || '',
        category_name: item.category_name || '',
        note: item.note || ''
      };
    });
  }
  
  resetSummary(): void {
    this.totalImportValue = 0;
    this.totalExportValue = 0;
    this.totalImportQuantity = 0;
    this.totalExportQuantity = 0;
    this.changeInQuantity = 0;
    this.changeInValue = 0;
  }
  
  calculateSummary(): void {
    this.resetSummary();
    
    this.tableData.forEach(item => {
      const inQuantity = item.in_quantity || 0;
      const outQuantity = item.out_quantity || 0;
      const unitPrice = item.unit_price || 0;
      
      this.totalImportQuantity += inQuantity;
      this.totalExportQuantity += outQuantity;
      this.totalImportValue += inQuantity * unitPrice;
      this.totalExportValue += outQuantity * unitPrice;
    });
    
    this.changeInQuantity = this.totalImportQuantity - this.totalExportQuantity;
    this.changeInValue = this.totalImportValue - this.totalExportValue;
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
        title: this.transloco.translate('transaction_date'),
        key: 'transaction_date_formatted',
        width: 120
      },
      {
        title: this.transloco.translate('unit'),
        key: 'unit',
        width: 80
      },
      {
        title: this.transloco.translate('in_quantity'),
        key: 'in_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('in_value'),
        key: 'in_value',
        width: 120,
        render: (record: any) => {
          return record.in_value ? `${record.in_value.toLocaleString('vi-VN')} VND` : '';
        }
      },
      {
        title: this.transloco.translate('out_quantity'),
        key: 'out_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('out_value'),
        key: 'out_value',
        width: 120,
        render: (record: any) => {
          return record.out_value ? `${record.out_value.toLocaleString('vi-VN')} VND` : '';
        }
      },
      {
        title: this.transloco.translate('category'),
        key: 'category_name',
        width: 120
      }
    ];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    this.isExporting = true;

    const request = this.buildInventoryReportRequest();
    delete request.page;
    delete request.limit;


    console.debug('Export detailed import export report request:', request);

    this.inventoryService
      .downloadStockTransactionsReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (blob: Blob) => {
          this.isExporting = false;
          const fileName = `detailed_import_export_report_${formatDate(new Date())}.xlsx`;
          saveAs(blob, fileName);
          this.message.success(this.transloco.translate('export_success'));
        },
        error => {
          this.isExporting = false;
          this.message.error(this.transloco.translate('export_failed'));
          console.error('Error exporting report:', error);
        }
      );
  }
}