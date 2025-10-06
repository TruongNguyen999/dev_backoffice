import { Component, OnDestroy, OnInit, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { AppContext } from '../../../core/services/app-context.service';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { HeaderService } from '../../../core/services/header.service';
import { saveAs } from 'file-saver';
import { formatDate } from '../../../shared/utils/format-date';
import { 
  InventoryAdjustmentDifferenceRequestDto, 
  InventoryAdjustmentDifferenceItemDto, 
  InventoryAdjustmentDifferenceResponseDto 
} from '../../models/inventory-adjustment-difference.model';

import { ProductService } from '../../../core/services/data/product.service';
import { IApiResponse } from '@bo/core/models';

@Component({
  selector: 'app-inventory-adjustment-difference',
  templateUrl: './inventory-adjustment-difference.component.html',
  styleUrls: ['./inventory-adjustment-difference.component.scss']
})
export class InventoryAdjustmentDifferenceComponent implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();
  filterForm: FormGroup;
  tableData = [];
  isLoading = false;
  isExporting = false;
  
  totalOverageQuantity = 0;
  totalShortageQuantity = 0;
  totalDifference = 0;
  totalInventoryProducts = 0;
  
  itemColumns = [];
  columns = [];
  reportId = 'inventory-adjustment-difference-report';
  pageSize = 10;
  page = 1;

  
  sortField = 'product_name';
  sortOrder: 'ASC' | 'DESC' = 'ASC';
  
  totalItems = 0;
  currentPage = 1;
  pagination: { pageIndex: number; pageSize: number; total: number } = {
    pageIndex: 1,
    pageSize: 10,
    total: 0
  };

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private headerService: HeaderService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private productService: ProductService
  ) {
    this.filterForm = this.fb.group({
      sites: [null],
      dateRange: [null],
      warehouses: [null],
      categories: [null],
      products: [null]
    });
  }

  ngOnInit(): void {
    const title = this.transloco.translate('reports_inventory.inventory_adjustment_difference_report');
    this.headerService.setTitle(title);
    
    this.itemColumns = this.getColumns();
    this.columns = this.itemColumns;
    
    this.page = 1;
    this.pageSize = 10;
    this.sortField = 'product_name';
    this.sortOrder = 'ASC';
    
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);
    
    this.onSubmit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }
  
  get warehouses(): FormControl {
    return this.filterForm.get('warehouses') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }



  onSubmit(): void {
    if (this.isLoading) return;
    this.isLoading = true;
    
    const request = this.buildReportRequest();
    

    
    this.inventoryService
      .getInventoryAdjustmentDifferenceReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: InventoryAdjustmentDifferenceResponseDto) => {
          this.isLoading = false;
          console.debug('Inventory adjustment difference report response:', response);
          
          if (response && response.items && response.items.length > 0) {
            this.tableData = this.processReportData(response.items);
            
            if (response.summary) {
              this.totalOverageQuantity = response.summary.total_overage_quantity || 0;
              this.totalShortageQuantity = response.summary.total_shortage_quantity || 0;
              this.totalDifference = response.summary.total_difference || 0;
              this.totalInventoryProducts = this.tableData.length;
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
            
            this.pagination = {
              pageIndex: this.currentPage,
              pageSize: this.pageSize,
              total: this.totalItems
            };
          } else {
            this.tableData = [];
            this.resetSummary();
            this.currentPage = 1;
            this.page = 1;
            this.totalItems = 0;
            this.pagination = {
              pageIndex: 1,
              pageSize: this.pageSize,
              total: 0
            };
          }
        },
        error => {
          this.isLoading = false;
          this.tableData = [];
          this.resetSummary();
          this.currentPage = 1;
          this.page = 1;
          this.totalItems = 0;
          this.pagination = {
            pageIndex: 1,
            pageSize: this.pageSize,
            total: 0
          };
          this.message.error(this.transloco.translate('reports_inventory.load_data_failed'));
          console.error('Error loading report:', error);
        }
      );
  }
  
  onPageChange(event: { page: number }): void {
    this.currentPage = event.page;
    this.page = event.page;
    this.onSubmit();
  }
  
  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.page = 1;
    this.currentPage = 1;
    this.onSubmit();
  }
  
  onSortChange(sort: { key: string; value: string }): void {
    this.sortField = sort.key;
    this.sortOrder = sort.value === 'ascend' ? 'ASC' : 'DESC';
    this.onSubmit();
  }

  buildReportRequest(): InventoryAdjustmentDifferenceRequestDto {
    const formValues = this.filterForm.value;
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const request: InventoryAdjustmentDifferenceRequestDto = {
      page: this.page,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder,
      start_date: formatDate(firstDay),
      end_date: formatDate(today),
    };
    
    if (formValues.sites) {
      request.site_ids = Array.isArray(formValues.sites) ? formValues.sites : [formValues.sites];
    }
    
    if (formValues.warehouses && formValues.warehouses.length) {
      request.warehouse_ids = formValues.warehouses;
    }

    if (formValues.categories && formValues.categories.length) {
      request.category_ids = formValues.categories;
    }

    if (formValues.products) {
      // Xử lý dữ liệu từ be-product-select với multiple=true
      if (Array.isArray(formValues.products)) {
        // Trường hợp chọn nhiều sản phẩm
        request.product_variant_ids = formValues.products.map(product => {
          // Kiểm tra nếu product là object có thuộc tính value
          return product && typeof product === 'object' && product.value ? product.value : product;
        });
      } else if (formValues.products && formValues.products.value) {
        // Trường hợp chọn một sản phẩm từ be-product-select
        request.product_variant_ids = [formValues.products.value];
      }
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

  processReportData(data: InventoryAdjustmentDifferenceItemDto[]): any[] {
    return data.map((item) => {
      return {
        ...item,
        product_name: item.product_name || 'Unknown Product',
        product_code: item.product_code || '',
        category_name: item.category_name || '',
        unit: item.unit || '',
        overage_quantity: item.overage_quantity || 0,
        shortage_quantity: item.shortage_quantity || 0,
        difference: item.difference || 0
      };
    });
  }
  
  resetSummary(): void {
    this.totalOverageQuantity = 0;
    this.totalShortageQuantity = 0;
    this.totalDifference = 0;
    this.totalInventoryProducts = 0;
  }
  
  @ViewChild('quantityTemplate', { static: false }) quantityTemplate: TemplateRef<any>;
  
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.columns = this.getColumns();
    });
  }
  
  calculateSummary(): void {
    this.resetSummary();
    
    this.totalInventoryProducts = this.tableData.length;
    
    this.tableData.forEach(item => {
      this.totalOverageQuantity += item.overage_quantity || 0;
      this.totalShortageQuantity += item.shortage_quantity || 0;
      this.totalDifference += item.difference || 0;
    });
  }
  
  getColumns(): any[] {
    return [
      {
        title: this.transloco.translate('reports_inventory.product_code'),
        key: 'product_code',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.product_name'),
        key: 'product_name',
        width: 200
      },
      {
        title: this.transloco.translate('reports_inventory.category_name'),
        key: 'category_name',
        width: 150
      },
      {
        title: this.transloco.translate('reports_inventory.unit'),
        key: 'unit',
        width: 80
      },
      {
        title: this.transloco.translate('reports_inventory.overage_quantity'),
        key: 'overage_quantity',
        width: 120,
        ...(this.quantityTemplate ? { tplCell: this.quantityTemplate } : {})
      },
      {
        title: this.transloco.translate('reports_inventory.shortage_quantity'),
        key: 'shortage_quantity',
        width: 120,
        ...(this.quantityTemplate ? { tplCell: this.quantityTemplate } : {})
      },
      {
        title: this.transloco.translate('reports_inventory.difference'),
        key: 'difference',
        width: 120,
        ...(this.quantityTemplate ? { tplCell: this.quantityTemplate } : {})
      }
    ];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    this.isExporting = true;

    const request = this.buildReportRequest();

    delete request.page;
    delete request.limit;

    console.debug('Export inventory adjustment difference report request:', request);

    this.inventoryService
      .downloadInventoryAdjustmentDifferenceReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (blob: Blob) => {
          this.isExporting = false;
          const fileName = `inventory_adjustment_difference_report_${formatDate(new Date())}.xlsx`;
          saveAs(blob, fileName);
          this.message.success(this.transloco.translate('reports_inventory.export_success'));
        },
        error => {
          this.isExporting = false;
          this.message.error(this.transloco.translate('reports_inventory.export_failed'));
          console.error('Error exporting report:', error);
        }
      );
  }
}