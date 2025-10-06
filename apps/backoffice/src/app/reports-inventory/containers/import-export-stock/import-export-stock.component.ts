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
import { ImportExportStockItemDto, ImportExportStockRequestDto, ImportExportStockResponseDto } from '../../models/import-export-stock.model';

@Component({
  selector: 'app-import-export-stock',
  templateUrl: './import-export-stock.component.html',
  styleUrls: ['./import-export-stock.component.scss']
})
export class ImportExportStockComponent implements OnInit, OnDestroy, AfterViewInit {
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
  sortField = 'product_name';
  sortOrder = 'ASC';
  
  // Summary values
  totalOpeningQuantity = 0;
  totalOpeningValue = 0;
  totalImportQuantity = 0;
  totalImportValue = 0;
  totalExportQuantity = 0;
  totalExportValue = 0;
  totalClosingQuantity = 0;
  totalClosingValue = 0;
  
  // Options for dropdowns
  siteOptions: { label: string; value: string }[] = [];
  warehouseOptions: { label: string; value: string }[] = [];
  categoryOptions: { label: string; value: string }[] = [];
  productOptions: { label: string; value: string }[] = [];
  
  // For report identification
  reportId = 'import-export-stock-report';
  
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
      sites: [null],
      warehouses: [null],
      categories: [null],
      products: [null]
    });
  }

  ngOnInit(): void {
    // Initialize date range to current month
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);
    
    // Load options for dropdowns
    this.loadSiteOptions();
    this.loadWarehouseOptions();
    this.loadCategoryOptions();
    this.loadProductOptions();
    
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
  get warehousesControl() { return this.filterForm.get('warehouses'); }
  get categoriesControl() { return this.filterForm.get('categories'); }
  get productsControl() { return this.filterForm.get('products'); }

  loadSiteOptions(): void {}

  loadWarehouseOptions(): void {}

  loadCategoryOptions(): void {}

  loadProductOptions(): void {
    this.productOptions = [
      { label: 'Sản phẩm ABC 1', value: 'pv1' },
      { label: 'Sản phẩm ABC 2', value: 'pv2' },
      { label: 'Sản phẩm ABC 3', value: 'pv3' }
    ];
  }



  onSubmit(): void {
    this.isLoading = true;
    this.resetSummary();
    
    const request = this.buildReportRequest();
    
    // Call the API
    this.inventoryService.getImportExportStockReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: ImportExportStockResponseDto) => {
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



  buildReportRequest(): ImportExportStockRequestDto {
    const formValues = this.filterForm.value;
    const request: ImportExportStockRequestDto = {
      page: this.page,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder as 'ASC' | 'DESC',
    };

    if (formValues.products && formValues.products.length) {
      request.product_variant_ids = formValues.products;
    }

    if (formValues.categories && formValues.categories.length) {
      request.category_ids = formValues.categories;
    }
    
    if (formValues.warehouses) {
      request.warehouse_ids = Array.isArray(formValues.warehouses) ? formValues.warehouses : [formValues.warehouses];
    }
    
    if (formValues.sites) {
      request.site_ids = Array.isArray(formValues.sites) ? formValues.sites : [formValues.sites];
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

  private processResponse(response: ImportExportStockResponseDto): void {
    if (response && response.items) {

      this.tableData = this.processReportData(response.items);
      

      if (response.summary) {
        this.totalOpeningQuantity = response.summary.total_opening_quantity || 0;
        this.totalOpeningValue = response.summary.total_opening_value || 0;
        this.totalImportQuantity = response.summary.total_import_quantity || 0;
        this.totalImportValue = response.summary.total_import_value || 0;
        this.totalExportQuantity = response.summary.total_export_quantity || 0;
        this.totalExportValue = response.summary.total_export_value || 0;
        this.totalClosingQuantity = response.summary.total_closing_quantity || 0;
        this.totalClosingValue = response.summary.total_closing_value || 0;
        

        if (this.tableData.length > 0) {
          const summaryRow = {
            id: 'summary-row',
            category_name: this.transloco.translate('total'),
            product_code: '',
            product_name: '',
            opening_quantity: this.totalOpeningQuantity,
            import_quantity: this.totalImportQuantity,
            export_quantity: this.totalExportQuantity,
            closing_quantity: this.totalClosingQuantity,
            opening_value: this.totalOpeningValue,
            import_value: this.totalImportValue,
            export_value: this.totalExportValue,
            closing_value: this.totalClosingValue,
            unit: '',
            attributes: '',
            site_name: '',
            warehouse_name: '',
            warehouse_code: '',
            isSummaryRow: true
          };
          this.tableData.push(summaryRow);
        }
      } else {
        this.resetSummary();
      }
      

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

  processReportData(data: ImportExportStockItemDto[]): any[] {
    return data.map(item => ({
      id: item.id,
      product_code: item.product_code || '',
      product_name: item.product_name || 'Unknown Product',
      category_name: item.category_name || '',
      opening_quantity: item.opening_quantity || 0,
      import_quantity: item.import_quantity || 0,
      export_quantity: item.export_quantity || 0,
      closing_quantity: item.closing_quantity || 0,
      opening_value: item.opening_value || 0,
      import_value: item.import_value || 0,
      export_value: item.export_value || 0,
      closing_value: item.closing_value || 0,
      unit: item.unit || '',
      attributes: item.attributes || '',
      site_name: item.site_name || '',
      warehouse_name: item.warehouse_name || 'Unknown Warehouse',
      warehouse_code: item.warehouse_code || ''
    }));
  }
  
  resetSummary(): void {
    this.totalOpeningValue = 0;
    this.totalOpeningQuantity = 0;
    this.totalImportValue = 0;
    this.totalExportValue = 0;
    this.totalImportQuantity = 0;
    this.totalExportQuantity = 0;
    this.totalClosingValue = 0;
    this.totalClosingQuantity = 0;
  }
  

  @ViewChild('valueTemplate', { static: false }) valueTemplate: TemplateRef<any>;
  @ViewChild('titleTemplate', { static: false }) titleTemplate: TemplateRef<any>;

  ngAfterViewInit(): void {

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
        title: this.transloco.translate('category'),
        key: 'category_name',
        width: 120,
        render: (record: any) => {
          if (record.isSummaryRow) {
            return `<span class="summary-row-title">${record.category_name}</span>`;
          }
          return record.category_name;
        }
      },
      {
        title: this.transloco.translate('unit'),
        key: 'unit',
        width: 80
      },
      {
        title: this.transloco.translate('attributes'),
        key: 'attributes',
        width: 120
      },
      {
        title: this.transloco.translate('site_name'),
        key: 'site_name',
        width: 120
      },
      {
        title: this.transloco.translate('warehouse_name'),
        key: 'warehouse_name',
        width: 120
      },
      {
        title: this.transloco.translate('opening_quantity'),
        key: 'opening_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('import_quantity'),
        key: 'import_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('export_quantity'),
        key: 'export_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('closing_quantity'),
        key: 'closing_quantity',
        width: 120
      },
      {
        title: this.transloco.translate('opening_value'),
        key: 'opening_value',
        width: 120,

        ...(this.valueTemplate ? { tplCell: this.valueTemplate } : {
          render: (record: any) => {
            return record.opening_value ? `${record.opening_value.toLocaleString('vi-VN')} VND` : '';
          }
        })
      },
      {
        title: this.transloco.translate('import_value'),
        key: 'import_value',
        width: 120,
        ...(this.valueTemplate ? { tplCell: this.valueTemplate } : {
          render: (record: any) => {
            return record.import_value ? `${record.import_value.toLocaleString('vi-VN')} VND` : '';
          }
        })
      },
      {
        title: this.transloco.translate('export_value'),
        key: 'export_value',
        width: 120,
        ...(this.valueTemplate ? { tplCell: this.valueTemplate } : {
          render: (record: any) => {
            return record.export_value ? `${record.export_value.toLocaleString('vi-VN')} VND` : '';
          }
        })
      },
      {
        title: this.transloco.translate('closing_value'),
        key: 'closing_value',
        width: 120,
        ...(this.valueTemplate ? { tplCell: this.valueTemplate } : {
          render: (record: any) => {
            return record.closing_value ? `${record.closing_value.toLocaleString('vi-VN')} VND` : '';
          }
        })
      }
    ];
  }


  getSummaryRow(): any {
    if (!this.tableData || this.tableData.length === 0) {
      return null;
    }
    
    return {
      category_name: this.transloco.translate('total'),
      product_code: '',
      product_name: '',
      unit: '',
      attributes: '',
      site_name: '',
      warehouse_name: '',
      opening_quantity: this.totalOpeningQuantity,
      import_quantity: this.totalImportQuantity,
      export_quantity: this.totalExportQuantity,
      closing_quantity: this.totalClosingQuantity,
      opening_value: this.totalOpeningValue,
      import_value: this.totalImportValue,
      export_value: this.totalExportValue,
      closing_value: this.totalClosingValue
    };
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    

    this.isExporting = true;
    
    const request = this.buildReportRequest();
    
    this.inventoryService.downloadImportExportStockReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {

          const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `import-export-stock-report-${new Date().getTime()}.xlsx`;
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