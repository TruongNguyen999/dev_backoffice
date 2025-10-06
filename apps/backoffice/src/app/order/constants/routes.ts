import { Routes } from '@angular/router';
import { ECoffeeGuard } from '@bo/core/guards/ecoffee.guard';
import { OrderComponent } from '../order.component';
import { OrderListComponent } from '../containers/order-list/order-list.component';
import { BarcodeTicketListComponent } from '../containers/barcode-list/barcode-ticket-list.component';

export const routes: Routes = [
  {
    path: '',
    component: OrderComponent,
    children: [
      {
        path: 'list',
        component: OrderListComponent
      },
      {
        path: 'printBarcode',
        component: BarcodeTicketListComponent
      },
    ]
  }
];
