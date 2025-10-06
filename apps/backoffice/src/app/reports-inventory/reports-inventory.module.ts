import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import {
  NzButtonModule,
  NzCardModule,
  NzIconModule,
  NzInputModule,
  NzPopoverModule,
  NzTabsModule,
  NzSelectModule,
  NzTableModule,
  NzSpinModule,
  NzPaginationModule
} from 'ng-zorro-antd';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { routes } from './constants/routes';
import { DetailedImportExportComponent } from './containers/detailed-import-export/detailed-import-export.component';
import { DetailedImportExportByTransactionComponent } from './containers/detailed-import-export-by-transaction/detailed-import-export-by-transaction.component';
import { IngredientUsageDetailComponent } from './containers/ingredient-usage-detail/ingredient-usage-detail.component';
import { ImportExportStockComponent } from './containers/import-export-stock/import-export-stock.component';
import { ExportByDateComponent } from './containers/export-by-date/export-by-date.component';
import { OverallInventoryComponent } from './containers/overall-inventory/overall-inventory.component';
import { UsageReportByIngredient } from './containers/usage-report-by-ingredient/usage-report-by-ingredient.component';
import { UsageReportByProductComponent } from './containers/usage-report-by-product/usage-report-by-product.component';
import { ReportsInventoryComponent } from './reports-inventory.component';
import { WarehouseTransferReportByDateComponent } from './containers/warehouse-transfer-report-by-date/warehouse-transfer-report-by-date.component';
import { WarehouseTransferReportComponent } from './containers/warehouse-transfer-report/warehouse-transfer-report.component';
import { InventoryAdjustmentDifferenceComponent } from './containers/inventory-adjustment-difference/inventory-adjustment-difference.component';
import { InventoryStockReportComponent } from './containers/inventory-stock-report/inventory-stock-report.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    TranslocoModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzTabsModule,
    NzPopoverModule,
    NzCardModule,
    NzFormModule,
    NzSelectModule,
    NzDatePickerModule,
    NzTableModule,
    NzSpinModule,
    NzPaginationModule
  ],
  declarations: [
    ReportsInventoryComponent,
    UsageReportByIngredient,
    OverallInventoryComponent,
    IngredientUsageDetailComponent,
    UsageReportByProductComponent,
    DetailedImportExportComponent,
    DetailedImportExportByTransactionComponent,
    ImportExportStockComponent,
    ExportByDateComponent,
    WarehouseTransferReportByDateComponent,
    WarehouseTransferReportComponent,
    InventoryAdjustmentDifferenceComponent,
    InventoryStockReportComponent,
  ],
  exports: [
    TranslocoModule
  ]
})
export class ReportsInventoryModule { }
