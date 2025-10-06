import { Routes } from '@angular/router';
import { CustomerDebtListComponent } from '../container/customer-debt-list/customer-debt-list.component';
export const CUSTOMER_DEBT_ROUTES: Routes = [
  {
    path: 'list',
    component: CustomerDebtListComponent,
  },
];
