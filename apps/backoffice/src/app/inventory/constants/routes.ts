import { Routes } from '@angular/router';
import { AdjustmentOrderBarcodeFormComponent } from '@bo/inventory/containers/adjustment-order-barcode-form/adjustment-order-barcode-form.component';
import { AdjustmentOrderDetailComponent } from '@bo/inventory/containers/adjustment-order-detail/adjustment-order-detail.component';
import { AdjustmentOrderExcelFormComponent } from '@bo/inventory/containers/adjustment-order-excel-form/adjustment-order-excel-form.component';
import { AdjustmentOrdersComponent } from '@bo/inventory/containers/adjustment-orders/adjustment-orders.component';
import { PurchaseOrderDetailComponent } from '@bo/inventory/containers/purchase-order-detail/purchase-order-detail.component';
import { TransferOrderDetailComponent } from '@bo/inventory/containers/transfer-order-detail/transfer-order-detail.component';
import { ReceivePurchaseOrderComponent } from '@bo/inventory/containers/receive-purchase-order/receive-purchase-order.component';
import { ReceiveTransferOrderComponent } from '@bo/inventory/containers/receive-transfer-order/receive-transfer-order.component';
import { SendTransferOrderComponent } from '@bo/inventory/containers/send-transfer-order/send-transfer-order.component';
import { StockOrderOutletComponent } from '@bo/inventory/containers/stock-order-outlet/stock-order-outlet.component';
import { TransferOrderFormComponent } from '@bo/inventory/containers/transfer-order-form/transfer-order-form.component';
import { TransferOrdersRequestComponent } from '@bo/inventory/containers/transfer-orders-request/transfer-orders-request.component';
import { ApprovePurchaseOrderComponent } from '../containers/approve-purchase-order/approve-purchase-order.component';
import { InventoryGroupsComponent } from '../containers/inventory-groups/inventory-groups.component';
import { ProductDetailsComponent } from '../containers/product-details/product-details.component';
import { ProductStocksComponent } from '../containers/product-stocks/product-stocks.component';
import { PurchaseOrderFormComponent } from '../containers/purchase-order-form/purchase-order-form.component';
import { PurchaseOrdersApproveComponent } from '../containers/purchase-orders-approve/purchase-orders-approve.component';
import { PurchaseOrdersRequestComponent } from '../containers/purchase-orders-request/purchase-orders-request.component';
import { SendPurchaseOrderComponent } from '../containers/send-purchase-order/send-purchase-order.component';
import { StockMovementHistoryComponent } from '../containers/stock-movement-history/stock-movement-history.component';
import { InventoryComponent } from '../inventory.component';
import { PriceListComponent } from '../containers/price-list/price-list.component';
import { PriceDetailFormComponent } from '../containers/price-detail-form/price-detail-form.component';
import { ProductCategoriesComponent } from '../containers/product-categories/product-categories.component';
import { ProductListComponent } from '../containers/product-list/product-list.component';
import { ProductEditComponent } from '../containers/product-edit/product-edit.component';
import { ProductBrandsComponent } from '../containers/product-brands/product-brands.component';
import { ProductAttributesComponent } from '../containers/product-attributes/product-attributes.component';
import { StockControlComponent } from '../containers/stock-control/stock-control.component';
import { OrderSummaryComponent } from '../containers/order-summary/order-summary.component';
import { OrderSummaryByProductComponent } from '../containers/order-summary-product/order-summary-product.component';
import { STOCK_CATEGORY, STOCK_ORDER_STATUS } from '@bepos/models-v1';
import { StockCheckComponent } from '../containers/stock-check/stock-check.component';
import { StockCheckFormComponent } from '../containers/stock-check-form/stock-check-form.component';
import { StockInitialComponent } from '../containers/stock-initial/stock-initial.component';
import { StockInitialFormComponent } from '../containers/stock-initial-form/stock-initial-form.component';

export const routes: Routes = [
  {
    path: '',
    component: InventoryComponent,
    children: [
      {
        path: '',
        component: InventoryGroupsComponent,
      },
      {
        path: 'purchase-orders',
        data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
        children: [
          {
            path: '',
            component: PurchaseOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
          },
          {
            path: 'create',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
          },
          {
            path: 'update/:purchaseId',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
          },
          {
            path: 'detail/:purchaseId',
            component: PurchaseOrderDetailComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
          },
        ],
      },
      {
        path: 'purchase-requests',
        data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_REQUEST },
        children: [
          {
            path: '',
            component: PurchaseOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_REQUEST },
          },
          {
            path: 'create',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_REQUEST },
          },
          {
            path: 'update/:purchaseId',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_REQUEST },
          },
          {
            path: 'detail/:purchaseId',
            component: PurchaseOrderDetailComponent,
            data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_REQUEST },
          },
        ],
      },
      {
        path: 'purchase-receipts',
        data: { TransactionCategory: STOCK_CATEGORY.RECEIPT },
        children: [
          {
            path: '',
            component: PurchaseOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.RECEIPT },
          },
          {
            path: 'create',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.RECEIPT },
          },
          {
            path: 'update/:purchaseId',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.RECEIPT },
          },
          {
            path: 'detail/:purchaseId',
            component: PurchaseOrderDetailComponent,
            data: { TransactionCategory: STOCK_CATEGORY.RECEIPT },
          },
        ],
      },
      {
        path: 'purchase-issues',
        data: { TransactionCategory: STOCK_CATEGORY.ISSUE },
        children: [
          {
            path: '',
            component: PurchaseOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.ISSUE },
          },
          {
            path: 'create',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.ISSUE },
          },
          {
            path: 'update/:purchaseId',
            component: PurchaseOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.ISSUE },
          },
          {
            path: 'detail/:purchaseId',
            component: PurchaseOrderDetailComponent,
            data: { TransactionCategory: STOCK_CATEGORY.ISSUE },
          },
        ],
      },
      {
        path: 'transfer-orders',
        data: { TransactionCategory: STOCK_CATEGORY.TRANSFER },
        children: [
          {
            path: '',
            component: TransferOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.TRANSFER },
          },
          {
            path: 'approval',
            component: TransferOrdersRequestComponent,
            data: { TransactionCategory: STOCK_CATEGORY.TRANSFER, FilterStatus: STOCK_ORDER_STATUS.DRAFT },
          },
          {
            path: 'create',
            component: TransferOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.TRANSFER },
          },
          {
            path: 'update/:transferId',
            component: TransferOrderFormComponent,
            data: { TransactionCategory: STOCK_CATEGORY.TRANSFER },
          },
          {
            path: 'detail/:transferId',
            component: TransferOrderDetailComponent,
            data: { TransactionCategory: STOCK_CATEGORY.TRANSFER },
          },
        ],
      },
      {
        path: 'purchase-order-approval',
        component: PurchaseOrdersApproveComponent,
        data: { TransactionCategory: STOCK_CATEGORY.PURCHASE_ORDER },
      },
      {
        path: 'adjustment-orders',
        children: [
          {
            path: '',
            component: AdjustmentOrdersComponent,
          },
          {
            path: 'create/barcode',
            component: AdjustmentOrderBarcodeFormComponent,
          },
          {
            path: 'create/excel',
            component: AdjustmentOrderExcelFormComponent,
          },
          {
            path: 'detail/:stockOrderId',
            component: StockOrderOutletComponent,
            children: [
              {
                path: '',
                component: AdjustmentOrderDetailComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'stock-orders',
        children: [
          {
            path: 'create/purchase',
            component: PurchaseOrderFormComponent,
          },
          {
            path: 'purchase/:stockOrderId',
            component: StockOrderOutletComponent,
            children: [
              {
                path: '',
                component: PurchaseOrderDetailComponent,
              },
              {
                path: 'send',
                component: SendPurchaseOrderComponent,
              },
              {
                path: 'approve',
                component: ApprovePurchaseOrderComponent,
              },
              {
                path: 'receive',
                component: ReceivePurchaseOrderComponent,
              },
            ],
          },
          {
            path: 'create/transfer',
            component: TransferOrderFormComponent,
          },
          {
            path: 'transfer/:stockOrderId',
            component: StockOrderOutletComponent,
            children: [
              {
                path: 'send',
                component: SendTransferOrderComponent,
              },
              {
                path: 'receive',
                component: ReceiveTransferOrderComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'order-summary',
        children: [
          {
            path: '',
            component: OrderSummaryComponent,
          },
          {
            path: 'product/:productId',
            component: OrderSummaryByProductComponent,
          },
        ],
      },
      {
        path: 'products',
        children: [
          {
            path: '',
            component: ProductListComponent,
          },
          {
            path: 'detail/:productId',
            component: ProductDetailsComponent,
          },
          {
            path: 'create',
            component: ProductEditComponent,
          },
          {
            path: 'update/:productId',
            component: ProductEditComponent,
          },
        ],
      },
      {
        path: 'stock-control',
        component: StockControlComponent,
      },
      {
        path: 'stock-initial',
        children: [
          {
            path: '',
            component: StockInitialComponent,
          },
          {
            path: 'approval',
            component: StockInitialComponent,            
            data: { isEdit: false, FilterStatus: STOCK_ORDER_STATUS.DRAFT },
          },
          {
            path: 'create',
            component: StockInitialFormComponent,
            data: { isEdit: true },
          },
          {
            path: 'update/:id',
            component: StockInitialFormComponent,
            data: { isEdit: true },
          },
          {
            path: 'detail/:id',
            component: StockInitialFormComponent,
            data: { isEdit: false },
          },
        ],
      },
      {
        path: 'stock-check',
        children: [
          {
            path: '',
            component: StockCheckComponent,
          },
          {
            path: 'approval',
            component: StockCheckComponent,            
            data: { isEdit: false, FilterStatus: STOCK_ORDER_STATUS.DRAFT },
          },
          {
            path: 'create',
            component: StockCheckFormComponent,
            data: { isEdit: true },
          },
          {
            path: 'update/:id',
            component: StockCheckFormComponent,
            data: { isEdit: true },
          },
          {
            path: 'detail/:id',
            component: StockCheckFormComponent,
            data: { isEdit: false },
          },
        ],
      },
      {
        path: 'stock-movement-history',
        component: StockMovementHistoryComponent,
      },
      {
        path: 'price-list',
        children: [
          {
            path: '',
            component: PriceListComponent,
          },
          {
            path: 'create',
            component: PriceDetailFormComponent,
          },
          {
            path: 'edit/:id',
            component: PriceDetailFormComponent,
          },
          {
            path: 'clone/:id',
            component: PriceDetailFormComponent,
            data: {
              isClone: true,
            },
          },
        ],
      },
      {
        path: 'product-categories',
        component: ProductCategoriesComponent,
      },
      {
        path: 'product-brands',
        component: ProductBrandsComponent,
      },
      {
        path: 'product-attributes',
        component: ProductAttributesComponent,
      },
      {
        path: 'product-stocks',
        component: ProductStocksComponent,
      },
    ],
  },
];
