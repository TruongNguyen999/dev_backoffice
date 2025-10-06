import { Routes } from '@angular/router';
import { OnlineOrdersComponent } from '../containers/online-orders/online-orders.component';
import { ReportsOrderComponent } from '../reports-order.component';


export const routes: Routes = [
  {
    path: '',
    component: ReportsOrderComponent,
    children: [
      {
        path: 'online',
        component: OnlineOrdersComponent,
      },
    ],
  },
];
