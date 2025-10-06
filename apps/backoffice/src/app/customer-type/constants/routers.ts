import { Routes } from '@angular/router';
import { CustomerTypeListComponent } from '../container/list/customer-type-list.component';
export const CUSTOMER_TYPE_ROUTES: Routes = [
  {
    path: 'list',
    component: CustomerTypeListComponent,
  },
];
