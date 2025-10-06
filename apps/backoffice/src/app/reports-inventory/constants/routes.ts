import { Routes } from '@angular/router';
import { DetailedImportExportComponent } from '../containers/detailed-import-export/detailed-import-export.component';
import { DetailedImportExportByTransactionComponent } from '../containers/detailed-import-export-by-transaction/detailed-import-export-by-transaction.component';
import { IngredientUsageDetailComponent } from '../containers/ingredient-usage-detail/ingredient-usage-detail.component';
import { OverallInventoryComponent } from '../containers/overall-inventory/overall-inventory.component';
import { UsageReportByIngredient } from '../containers/usage-report-by-ingredient/usage-report-by-ingredient.component';
import { UsageReportByProductComponent } from '../containers/usage-report-by-product/usage-report-by-product.component';
import { ReportsInventoryComponent } from '../reports-inventory.component';
import { ImportExportStockComponent } from '../containers/import-export-stock/import-export-stock.component';
import { ExportByDateComponent } from '../containers/export-by-date/export-by-date.component';
import { WarehouseTransferReportByDateComponent } from '../containers/warehouse-transfer-report-by-date/warehouse-transfer-report-by-date.component';
import { WarehouseTransferReportComponent } from '../containers/warehouse-transfer-report/warehouse-transfer-report.component';
import { InventoryAdjustmentDifferenceComponent } from '../containers/inventory-adjustment-difference/inventory-adjustment-difference.component';
import { InventoryStockReportComponent } from '../containers/inventory-stock-report/inventory-stock-report.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsInventoryComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: '/reports'
      },
      {
        path: 'inventory-report',
        component: OverallInventoryComponent,
      },
      {
        path: 'usage-report-by-product',
        component: UsageReportByProductComponent,
      },
      {
        path: 'usage-report-by-ingredient',
        component: UsageReportByIngredient,
      },
      {
        path: 'ingredient-usage-detail/:name',
        component: IngredientUsageDetailComponent,
      },
      {
        path: 'detailed-import-export',
        component: DetailedImportExportComponent,
      },
      {
        path: 'import-export-stock',
        component: ImportExportStockComponent,
      },
      {
        path: 'export-by-date',
        component: ExportByDateComponent,
      },
      {
        path: 'warehouse-transfer-report-by-date',
        component: WarehouseTransferReportByDateComponent,
      },
      {
        path: 'detailed-import-export-by-transaction',
        component: DetailedImportExportByTransactionComponent,
      },
      {
        path: 'inventory-adjustment-difference',
        component: InventoryAdjustmentDifferenceComponent,
      },
      {
        path: 'inventory-stock-report',
        component: InventoryStockReportComponent,
      },
      {
        path: 'warehouse-transfer-report',
        component: WarehouseTransferReportComponent,
      }
    ]
  }
];
