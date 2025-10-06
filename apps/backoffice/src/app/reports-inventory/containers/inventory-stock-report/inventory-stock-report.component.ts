import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { InventoryStockReportRequestDto } from '@bo/reports-inventory/models/inventory-stock-report.model';

@Component({
  selector: 'be-inventory-stock-report',
  templateUrl: './inventory-stock-report.component.html',
  styleUrls: ['./inventory-stock-report.component.scss'],
})
export class InventoryStockReportComponent implements OnInit, OnDestroy {
  totalItems = 0;
  totalValue = 0;
  belowThresholdItems = 0;

  rows: IRowData[] = [];
  expandedRows: { [key: string]: IRowData[] } = {};
  isLoadingExpanded: { [key: string]: boolean } = {};
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.INVENTORY_STOCK_REPORT;

  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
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
  get standardUnit(): FormControl {
    return this.filterForm.get('standardUnit') as FormControl;
  }
  
  units: any[] = [];

  destroyed$ = new Subject<void>();
  page = 1;
  pageSize = 10;
  total = 0;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
    private header: HeaderService,
  ) {}

  ngOnInit() {
    this.header.title = 'reports_inventory.inventory_stock_report';
    this.filterForm = this.fb.group({
      sites: null,
      warehouses: null,
      categories: null,
      products: null,
      standardUnit: null,
    });

    this.loadUnits();
    
    this.getReport();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.isLoading = true;
    this.getReport();
  }

  fetchData($event: { page?: number }) {
    this.isLoading = true;
    this.page = $event.page || 1;
    this.getReport();
  }
  


  onExcelExport() {
    this.isExporting = true;
    const params = this.buildInventoryStockReportRequest();
    
    this.inventoryService.exportInventoryReport(params)
      .pipe(finalize(() => this.isExporting = false))
      .subscribe(blob => {
        const fileName = `inventory_stock_report_${new Date().getTime()}.xlsx`;
        saveAs(blob, fileName);
      });
  }

  toggleExpandRow(row: IRowData) {
    const productId = row.product_variant_id as string;
    
    if (this.expandedRows[productId]) {
      delete this.expandedRows[productId];
      return;
    }
    
    this.isLoadingExpanded[productId] = true;
    
    const item = this.rows.find(r => r.product_variant_id === productId);
    if (item && item.lots && item.lots.length > 0) {
      this.expandedRows[productId] = item.lots.map(lot => ({
        id: lot.lot_id,
        lot_code: lot.lot_code,
        warehouse: lot.warehouse_name,
        quantity: lot.quantity,
        expiry_date: lot.expiry_date,
        stock_value: lot.stock_value
      }));
      this.isLoadingExpanded[productId] = false;
      return;
    }
    
    const params = this.buildInventoryStockReportRequest();
    params.product_variant_ids = [productId];
    params.show_by_lot = true;
    
    this.inventoryService.getInventoryStockReport(params)
      .pipe(finalize(() => this.isLoadingExpanded[productId] = false))
      .subscribe(response => {
        if (response && response.items && response.items.length > 0 && response.items[0].lots) {
          this.expandedRows[productId] = response.items[0].lots.map(lot => ({
            id: lot.lot_id,
            lot_code: lot.lot_code,
            warehouse: lot.warehouse_name,
            quantity: lot.quantity,
            expiry_date: lot.expiry_date,
            stock_value: lot.stock_value
          }));
        } else {
          this.expandedRows[productId] = [];
        }
      });
  }





  private loadUnits() {
    this.inventoryService.getUnits().subscribe(result => {
      this.units = result && result.data && result.data.units ? result.data.units : [];
    });
  }
  
  private buildInventoryStockReportRequest(): InventoryStockReportRequestDto {
    const params: InventoryStockReportRequestDto = {
      page: this.page,
      limit: this.pageSize,
      sort_by: 'product_name',
      sort_order: 'ASC'
    };
    
    if (this.sites.value) {
      params.site_ids = [this.sites.value];
    }
    
    if (this.warehouses.value) {
      params.warehouse_ids = [this.warehouses.value];
    }
    
    if (this.categories.value && this.categories.value.length) {
      params.category_ids = this.categories.value;
    }
    
    if (this.products) {
      if (Array.isArray(this.products.value)) {
        params.product_variant_ids = this.products.value.map(product => {
          return product && typeof product === 'object' && product.value ? product.value : product;
        });
      } else if (this.products && this.products.value) {
        params.product_variant_ids = [this.products.value];
      }
    }
    
    if (this.standardUnit.value) {
      params.unit_type = this.standardUnit.value;
    }
    
    return params;
  }
  
  private getReport() {
    const params = this.buildInventoryStockReportRequest();
    
    this.inventoryService.getInventoryStockReport(params)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.isLoading = false)
      )
      .subscribe(response => {
        if (response) {
          if (response.summary) {
            this.totalItems = response.summary.total_products || 0;
            this.totalValue = response.summary.total_stock_value || 0;
            this.belowThresholdItems = response.summary.below_threshold_count || 0;
          }
          
          if (response.pagination) {
            this.total = response.pagination.total;
          }
          
          if (response.items) {
            this.rows = response.items.map((item, index) => ({
              ...item,
              id: item.product_variant_id,
              stt: (this.page - 1) * this.pageSize + index + 1,
              value: item.stock_value,
              attributes: item.product_attributes || '',
              actions: 'detail'
            }));
          } else {
            this.rows = [];
          }
        }
      });
  }
}