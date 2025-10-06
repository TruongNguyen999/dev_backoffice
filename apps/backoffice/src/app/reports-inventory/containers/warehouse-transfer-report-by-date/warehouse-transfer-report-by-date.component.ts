import { Component, OnDestroy, OnInit, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { formatDate } from '../../../shared/utils/format-date';
import { WarehouseTransferReportByDateRequestDto, WarehouseTransferReportByDateResponseDto, WarehouseTransferReportByDateItemDto } from '../../models/warehouse-transfer-report-by-date.model';
import { AppContext } from '@bo/core/services/app-context.service';

@Component({
  selector: 'app-warehouse-transfer-report-by-date',
  templateUrl: './warehouse-transfer-report-by-date.component.html',
  styleUrls: ['./warehouse-transfer-report-by-date.component.scss']
})
export class WarehouseTransferReportByDateComponent implements OnInit, OnDestroy, AfterViewInit {
  filterForm: FormGroup;
  isLoading = false;
  isExporting = false;
  tableData: any[] = [];
  columns: any[] = [];
  
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  
  sortField = 'product_name';
  sortOrder = 'ASC';
  
  totalQuantity = 0;
  
  reportId = 'warehouse-transfer-report-by-date';
  
  dates: string[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private appContext: AppContext
  ) {
    this.filterForm = this.fb.group({
      dateRange: [null],
      sourceSites: [null],
      sourceWarehouses: [null],
      destSites: [null],
      destWarehouses: [null],
      categories: [null],
      products: [null]
    });
  }

  ngOnInit(): void {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.filterForm.get('dateRange').setValue([firstDay, today]);
    
    this.columns = this.getColumns();
    
    this.onSubmit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get dateRangeControl() { return this.filterForm.get('dateRange'); }
  get sourceSitesControl() { return this.filterForm.get('sourceSites'); }
  get sourceWarehousesControl() { return this.filterForm.get('sourceWarehouses'); }
  get destSitesControl() { return this.filterForm.get('destSites'); }
  get destWarehousesControl() { return this.filterForm.get('destWarehouses'); }
  get categoriesControl() { return this.filterForm.get('categories'); }
  get productsControl() { return this.filterForm.get('products'); }



  onSubmit(): void {
    this.isLoading = true;
    this.resetSummary();
    
    const request = this.buildReportRequest();
    
    this.inventoryService.getWarehouseTransferReportByDate(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response) => {
          this.processResponse(response);
          this.isLoading = false;
        },
        error => {
          console.error('Error fetching report data:', error);
          this.message.error(this.transloco.translate('reports_inventory.error_loading_data'));
          this.isLoading = false;
        }
      );
  }

  onPageChange(page: number): void {
    this.currentPage = page;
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

  buildReportRequest(): WarehouseTransferReportByDateRequestDto {
    const formValues = this.filterForm.value;
    const request: WarehouseTransferReportByDateRequestDto = {
      page: this.currentPage,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder as 'ASC' | 'DESC',
    };

    if (formValues.sourceSites && formValues.sourceSites.length > 0) {
      request.source_site_ids = formValues.sourceSites;
    }
    
    if (formValues.sourceWarehouses && formValues.sourceWarehouses.length > 0) {
      request.source_warehouse_ids = formValues.sourceWarehouses;
    }
    
    if (formValues.destSites && formValues.destSites.length > 0) {
      request.dest_site_ids = formValues.destSites;
    }
    
    if (formValues.destWarehouses && formValues.destWarehouses.length > 0) {
      request.dest_warehouse_ids = formValues.destWarehouses;
    }

    if (formValues.categories && formValues.categories.length > 0) {
      request.category_ids = formValues.categories;
    }
    
    if (formValues.products && formValues.products.length > 0) {
      request.product_variant_ids = formValues.products.map(product => {
        return typeof product === 'object' && product !== null ? product.value : product;
      });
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

  private processResponse(response: WarehouseTransferReportByDateResponseDto): void {
    if (response) {
      this.dates = response.dates || [];
      
      this.columns = this.getColumns();
      
      if (response.items && response.items.length > 0) {
        this.tableData = this.processReportData(response.items);
        
        if (response.summary) {
          this.totalQuantity = response.summary.total_quantity || 0;
          
          const summaryRow = {
            id: 'summary-row',
            product_name: this.transloco.translate('reports_inventory.total'),
            total_quantity: this.totalQuantity,
            isSummaryRow: true
          };
          
          if (response.daily_totals) {
            response.daily_totals.forEach(dailyTotal => {
              summaryRow[`quantity_${dailyTotal.date}`] = dailyTotal.total_quantity;
            });
          }
          
          this.tableData.push(summaryRow);
        }
      } else {
        this.tableData = [];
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

  processReportData(items: WarehouseTransferReportByDateItemDto[]): any[] {
    return items.map(item => {
      const row: any = {
        id: item.product_variant_id,
        product_variant_id: item.product_variant_id,
        product_code: item.product_code || '',
        product_name: item.product_name || 'Unknown Product',
        category_id: item.category_id,
        category_name: item.category_name || '',
        unit: item.unit || '',
        total_quantity: item.total_quantity || 0
      };
      
      if (item.daily_quantities) {
        Object.keys(item.daily_quantities).forEach(date => {
          row[`quantity_${date}`] = item.daily_quantities[date];
        });
      }
      
      return row;
    });
  }
  
  resetSummary(): void {
    this.totalQuantity = 0;
  }
  
  @ViewChild('quantityTemplate', { static: false }) quantityTemplate: TemplateRef<any>;
  @ViewChild('dateTemplate', { static: false }) dateTemplate: TemplateRef<any>;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.columns = this.getColumns();
    });
  }

  getColumns(): any[] {
    const baseColumns = [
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
        title: this.transloco.translate('reports_inventory.product_category'),
        key: 'category_name',
        width: 150
      },
      {
        title: this.transloco.translate('reports_inventory.unit'),
        key: 'unit',
        width: 100
      },
      {
        title: this.transloco.translate('reports_inventory.transaction_date'),
        key: 'transaction_date',
        width: 120,
        ...(this.dateTemplate ? { tplCell: this.dateTemplate } : {})
      },
      {
        title: this.transloco.translate('reports_inventory.total'),
        key: 'total_quantity',
        width: 120,
        ...(this.quantityTemplate ? { tplCell: this.quantityTemplate } : {})
      }
    ];
    
    const dateColumns = this.dates.map(date => ({
      title: date,
      key: `quantity_${date}`,
      width: 120,
      ...(this.quantityTemplate ? { tplCell: this.quantityTemplate } : {})
    }));
    
    return [...baseColumns, ...dateColumns];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    
    this.isExporting = true;
    
    const request = this.buildReportRequest();
    
    this.inventoryService.downloadWarehouseTransferReportByDate(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `warehouse-transfer-report-by-date-${new Date().getTime()}.xlsx`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          
          this.isExporting = false;
          this.message.success(this.transloco.translate('reports_inventory.export_success'));
        },
        error => {
          console.error('Error exporting report:', error);
          this.message.error(this.transloco.translate('reports_inventory.export_failed'));
          this.isExporting = false;
        }
      );
  }
}