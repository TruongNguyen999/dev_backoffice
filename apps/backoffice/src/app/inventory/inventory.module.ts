import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LabelPrinterModule } from '@bo/label-printer/label-printer.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzDatePickerModule,
  NzDropDownModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzModalModule,
  NzPopconfirmModule,
  NzProgressModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTableModule,
  NzTabsModule,
  NzToolTipModule,
  NzTreeModule,
  NzTreeSelectModule,
  NzUploadModule,
} from 'ng-zorro-antd';
import { AddItemDialogComponent } from './components/add-item-dialog/add-item-dialog.component';
import { CommonProductInfoComponent } from './components/common-product-info/common-product-info.component';
import { EditItemDialogComponent } from './components/edit-item-dialog/edit-item-dialog.component';
import { EditItemRequestDialogComponent } from './components/edit-item-request-dialog/edit-item-request-dialog.component';
import { OrderInfoFormComponent } from './components/order-info-form/order-info-form.component';
import { ReceiveItemDialogComponent } from './components/receive-item-dialog/receive-item-dialog.component';
import { StockItemSelectComponent } from './components/stock-item-select/stock-item-select.component';
import {
  ActionColumnDirective,
  StockItemsTableComponent,
} from './components/stock-items-table';
import { routes } from './constants/routes';
import { AdjustmentOrderBarcodeFormComponent } from './containers/adjustment-order-barcode-form/adjustment-order-barcode-form.component';
import { AdjustmentOrderDetailComponent } from './containers/adjustment-order-detail/adjustment-order-detail.component';
import { AdjustmentOrderExcelFormComponent } from './containers/adjustment-order-excel-form/adjustment-order-excel-form.component';
import { AdjustmentOrdersComponent } from './containers/adjustment-orders/adjustment-orders.component';
import { ApprovePurchaseOrderComponent } from './containers/approve-purchase-order/approve-purchase-order.component';
import { PurchaseOrderDetailComponent } from './containers/purchase-order-detail/purchase-order-detail.component';
import { InventoryGroupsComponent } from './containers/inventory-groups/inventory-groups.component';
import { ProductDetailsComponent } from './containers/product-details/product-details.component';
import { PurchaseOrderFormComponent } from './containers/purchase-order-form/purchase-order-form.component';
import { SiteTreeDirective } from './containers/purchase-order-form/site-tree.directive';
import { PurchaseOrdersApproveComponent } from './containers/purchase-orders-approve/purchase-orders-approve.component';
import { PurchaseOrdersRequestComponent } from './containers/purchase-orders-request/purchase-orders-request.component';
import { ReceivePurchaseOrderComponent } from './containers/receive-purchase-order/receive-purchase-order.component';
import { ReceiveTransferOrderComponent } from './containers/receive-transfer-order/receive-transfer-order.component';
import { SendPurchaseOrderComponent } from './containers/send-purchase-order/send-purchase-order.component';
import { SendTransferOrderComponent } from './containers/send-transfer-order/send-transfer-order.component';
import { StockMovementHistoryComponent } from './containers/stock-movement-history/stock-movement-history.component';
import { StockOrderOutletComponent } from './containers/stock-order-outlet/stock-order-outlet.component';
import { TransferOrderFormComponent } from './containers/transfer-order-form/transfer-order-form.component';
import { TransferOrdersRequestComponent } from './containers/transfer-orders-request/transfer-orders-request.component';
import { InventoryComponent } from './inventory.component';
import { ExportTransferOrderComponent } from './components/export-transfer-order/export-transfer-order.component';
import { PriceListComponent } from './containers/price-list/price-list.component';
import { PriceDetailFormComponent } from './containers/price-detail-form/price-detail-form.component';
import { ProductSelectDialog } from './components/product-select-dialog/product-select-dialog';
import { ProductCategoriesComponent } from './containers/product-categories/product-categories.component';
import { ProductListComponent } from './containers/product-list/product-list.component';
import { ProductStocksComponent } from './containers/product-stocks/product-stocks.component';
import { ProductEditComponent } from './containers/product-edit/product-edit.component';
import { ProductBrandsComponent } from './containers/product-brands/product-brands.component';
import { ProductBandFormComponent } from './components/product-brand-form/product-brand-form.component';
import { ProductAttributesComponent } from './containers/product-attributes/product-attributes.component';
import { ProductAttributeFormComponent } from './components/product-attribute-form/product-attribute-form.component';
import { ProductCategoryFormComponent } from './components/product-category-form/product-category-form.component';
import { StockControlComponent } from './containers/stock-control/stock-control.component';
import { OrderSummaryComponent } from './containers/order-summary/order-summary.component';
import { OrderSummaryByProductComponent } from './containers/order-summary-product/order-summary-product.component';
import { StockChildsTableComponent } from './components/stock-childs-table/stock-childs-table.component';
import { IssueInfoFormComponent } from './components/issue-info-form/issue-info-form.component';
import { ReceiptInfoFormComponent } from './components/receipt-info-form/receipt-info-form.component';
import { StockCheckComponent } from './containers/stock-check/stock-check.component';
import { StockCheckFormComponent } from './containers/stock-check-form/stock-check-form.component';
import { RequestInfoFormComponent } from './components/request-info-form/request-info-form.component';
import { TransferOrderDetailComponent } from './containers/transfer-order-detail/transfer-order-detail.component';
import { StockInitialComponent } from './containers/stock-initial/stock-initial.component';
import { StockInitialFormComponent } from './containers/stock-initial-form/stock-initial-form.component';

@NgModule({
  declarations: [
    InventoryComponent,
    InventoryGroupsComponent,
    PurchaseOrdersRequestComponent,
    PurchaseOrdersApproveComponent,
    PurchaseOrderFormComponent,
    SiteTreeDirective,
    ProductListComponent,
    ProductDetailsComponent,
    ProductEditComponent,
    ProductStocksComponent,
    StockMovementHistoryComponent,
    OrderInfoFormComponent,
    IssueInfoFormComponent,
    ReceiptInfoFormComponent,
    RequestInfoFormComponent,
    AddItemDialogComponent,
    EditItemDialogComponent,
    CommonProductInfoComponent,
    EditItemRequestDialogComponent,
    StockItemsTableComponent,
    StockChildsTableComponent,
    SendPurchaseOrderComponent,
    ApprovePurchaseOrderComponent,
    ActionColumnDirective,
    StockItemSelectComponent,
    StockOrderOutletComponent,
    ReceivePurchaseOrderComponent,
    ReceiveItemDialogComponent,
    PurchaseOrderDetailComponent,
    TransferOrdersRequestComponent,
    AdjustmentOrdersComponent,
    TransferOrderFormComponent,
    TransferOrderDetailComponent,
    SendTransferOrderComponent,
    ReceiveTransferOrderComponent,
    AdjustmentOrderBarcodeFormComponent,
    AdjustmentOrderExcelFormComponent,
    AdjustmentOrderDetailComponent,
    ExportTransferOrderComponent,
    PriceListComponent,
    PriceDetailFormComponent,
    ProductSelectDialog,
    ProductCategoriesComponent,
    ProductCategoryFormComponent,
    ProductBrandsComponent,
    ProductBandFormComponent,
    ProductAttributesComponent,
    ProductAttributeFormComponent,
    StockControlComponent,
    StockCheckComponent,
    StockCheckFormComponent,
    StockInitialComponent,
    StockInitialFormComponent,
    OrderSummaryComponent,
    OrderSummaryByProductComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule,
    NzInputModule,
    NzFormModule,
    NzIconModule,
    NzTabsModule,
    NzDatePickerModule,
    NzSelectModule,
    NzTreeSelectModule,
    NzSwitchModule,
    NzModalModule,
    NzUploadModule,
    NzCheckboxModule,
    NzDropDownModule,
    LabelPrinterModule,
    NzSpinModule,
    NzTreeModule,
    NzPopconfirmModule,
    NzToolTipModule,
    LazyLoadImageModule,
    NzProgressModule,
    NzAlertModule,
    NzTableModule,
    NzRadioModule
  ],
  entryComponents: [
    AddItemDialogComponent,
    EditItemDialogComponent,
    EditItemRequestDialogComponent,
    ReceiveItemDialogComponent,
  ],
})
export class InventoryModule { }
