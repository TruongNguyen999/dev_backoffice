import { Routes } from '@angular/router';
import { PaymentsHistoryComponent } from '../containers/payments-history/payments-history.component';
import { PaymentsOverallComponent } from '../containers/payments-overall/payments-overall.component';
import { ReportsPaymentComponent } from '../reports-payment.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsPaymentComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: '/reports'
      },
      {
        path: 'overall',
        component: PaymentsOverallComponent
      },
      {
        path: 'history',
        component: PaymentsHistoryComponent
      }
    ]
  }
];
