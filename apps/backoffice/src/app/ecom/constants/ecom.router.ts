import { Routes } from '@angular/router';
import { ProductEcomComponent } from '../container/product/product-ecom.component';
import { ReceiptEcomComponent } from '../container/receipt/receipt-ecom.component';
import { MonitorEcomComponent } from '../container/monitor/monitor-ecom.component';
import { OrderEcomComponent } from '../container/monitor/order/order-ecom.compoent';
import { SitesEcomComponent } from '../container/monitor/sites/sites-ecom.component';
import { OrderReturnEcomComponent } from '../container/monitor/order-return/order-return-ecom.component';
export const ECOM: Routes = [
  {
    path: 'product',
    component: ProductEcomComponent,
  },
  {
    path: 'receipt',
    component: ReceiptEcomComponent,
  },
  {
    path: 'return',
    component: OrderReturnEcomComponent,
  },
  {
    path: 'monitor',
    component: MonitorEcomComponent,
  },
  {
    path: 'order',
    component: OrderEcomComponent,
  },
  {
    path: 'sites',
    component: SitesEcomComponent,
  },
];
