import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InventoryService } from '../../../core/services/data/inventory.service';
import { formatDate } from '../../../shared/utils/format-date';
import { WarehouseTransferReportRequestDto, WarehouseTransferReportResponseDto, WarehouseTransferReportItemDto } from '../../models/warehouse-transfer-report.model';
import { AppContext } from '@bo/core/services/app-context.service';

@Component({
  selector: 'app-warehouse-transfer-report',
  templateUrl: './warehouse-transfer-report.component.html',
  styleUrls: ['./warehouse-transfer-report.component.scss']
})
export class WarehouseTransferReportComponent implements OnInit, OnDestroy {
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
  
  totalExportQuantity = 0;
  totalImportQuantity = 0;
  totalDifference = 0;
  
  reportId = 'warehouse-transfer-report';
  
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
      exportSites: [null],
      exportWarehouses: [null],
      importSites: [null],
      importWarehouses: [null],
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
  get exportSitesControl() { return this.filterForm.get('exportSites'); }
  get exportWarehousesControl() { return this.filterForm.get('exportWarehouses'); }
  get importSitesControl() { return this.filterForm.get('importSites'); }
  get importWarehousesControl() { return this.filterForm.get('importWarehouses'); }
  get categoriesControl() { return this.filterForm.get('categories'); }
  get productsControl() { return this.filterForm.get('products'); }

  onSubmit(): void {
    this.isLoading = true;
    this.resetSummary();
    
    const request = this.buildReportRequest();
    
    this.inventoryService.getWarehouseTransferReport(request)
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

  buildReportRequest(): WarehouseTransferReportRequestDto {
    const formValues = this.filterForm.value;
    const request: WarehouseTransferReportRequestDto = {
      page: this.currentPage,
      limit: this.pageSize,
      sort_by: this.sortField,
      sort_order: this.sortOrder as 'ASC' | 'DESC',
    };

    if (formValues.exportSites && formValues.exportSites.length > 0) {
      request.source_site_ids = formValues.exportSites;
    }
    
    if (formValues.exportWarehouses && formValues.exportWarehouses.length > 0) {
      request.source_warehouse_ids = formValues.exportWarehouses;
    }

    if (formValues.importSites && formValues.importSites.length > 0) {
      request.dest_site_ids = formValues.importSites;
    }
    
    if (formValues.importWarehouses && formValues.importWarehouses.length > 0) {
      request.dest_warehouse_ids = formValues.importWarehouses;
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

  private processResponse(response: WarehouseTransferReportResponseDto): void {
    if (response) {
      if (response.items && response.items.length > 0) {
        this.tableData = this.processReportData(response.items);
        
        if (response.summary) {
          this.totalExportQuantity = response.summary.total_export_quantity || 0;
          this.totalImportQuantity = response.summary.total_import_quantity || 0;
          this.totalDifference = response.summary.total_difference || 0;
          const totalExpectedImport = response.summary.total_expected_import || 0;
          const totalExpectedExport = response.summary.total_expected_export || 0;
          
          const summaryRow = {
            id: 'summary-row',
            product_name: this.transloco.translate('reports_inventory.total'),
            export_quantity: this.totalExportQuantity,
            import_quantity: this.totalImportQuantity,
            difference: this.totalDifference,
            expected_import: totalExpectedImport,
            expected_export: totalExpectedExport,
            isSummaryRow: true
          };
          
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

  processReportData(items: WarehouseTransferReportItemDto[]): any[] {
    return items.map(item => {
      return {
        id: item.id,
        product_variant_id: item.product_variant_id,
        product_code: item.product_code || '',
        product_name: item.product_name || 'Unknown Product',
        attribute: item.attribute || '',
        unit: item.unit || '',
        category_id: item.category_id,
        category_name: item.category_name || '',
        transaction_date: item.transaction_date,
        transaction_date_formatted: item.transaction_date_formatted || '',
        export_site_id: item.export_site_id,
        export_site_name: item.export_site_name || '',
        export_warehouse_id: item.export_warehouse_id,
        export_warehouse_name: item.export_warehouse_name || '',
        import_site_id: item.import_site_id,
        import_site_name: item.import_site_name || '',
        import_warehouse_id: item.import_warehouse_id,
        import_warehouse_name: item.import_warehouse_name || '',
        export_quantity: item.export_quantity || 0,
        import_quantity: item.import_quantity || 0,
        difference: item.difference || 0,
        expected_import: item.expected_import || 0,
        expected_export: item.expected_export || 0
      };
    });
  }
  
  resetSummary(): void {
    this.totalExportQuantity = 0;
    this.totalImportQuantity = 0;
    this.totalDifference = 0;
  }

  getColumns(): any[] {
    return [
      {
        title: this.transloco.translate('reports_inventory.product_code'),
        key: 'product_code',
        width: 100
      },
      {
        title: this.transloco.translate('reports_inventory.product_name'),
        key: 'product_name',
        width: 180
      },
      {
        title: this.transloco.translate('reports_inventory.attribute'),
        key: 'attribute',
        width: 100
      },
      {
        title: this.transloco.translate('reports_inventory.unit'),
        key: 'unit',
        width: 80
      },
      {
        title: this.transloco.translate('reports_inventory.product_category'),
        key: 'category_name',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.export_site'),
        key: 'export_site_name',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.export_warehouse'),
        key: 'export_warehouse_name',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.import_site'),
        key: 'import_site_name',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.import_warehouse'),
        key: 'import_warehouse_name',
        width: 120
      },
      {
        title: this.transloco.translate('reports_inventory.export_quantity'),
        key: 'export_quantity',
        width: 100,
        cellTemplate: 'quantityTemplate'
      },
      {
        title: this.transloco.translate('reports_inventory.import_quantity'),
        key: 'import_quantity',
        width: 100,
        cellTemplate: 'quantityTemplate'
      },
      {
        title: this.transloco.translate('reports_inventory.difference'),
        key: 'difference',
        width: 100,
        cellTemplate: 'quantityTemplate'
      },
      {
        title: this.transloco.translate('reports_inventory.expected_import'),
        key: 'expected_import',
        width: 100,
        cellTemplate: 'quantityTemplate'
      },
      {
        title: this.transloco.translate('reports_inventory.expected_export'),
        key: 'expected_export',
        width: 100,
        cellTemplate: 'quantityTemplate'
      }
    ];
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    
    this.isExporting = true;
    
    const request = this.buildReportRequest();
    
    this.inventoryService.downloadWarehouseTransferReport(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `warehouse-transfer-report-${new Date().getTime()}.xlsx`;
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