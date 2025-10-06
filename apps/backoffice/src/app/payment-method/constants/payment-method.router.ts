import { Routes } from '@angular/router';
import { PaymentMethodListComponent } from '../containers/list/payment-method-list.component';
export const PAYMENT_METHOD_ROUTES: Routes = [
  {
    path: 'list',
    component: PaymentMethodListComponent,
  },
];
