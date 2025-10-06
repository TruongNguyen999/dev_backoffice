import { Routes } from '@angular/router';
import { OverallVoucherHistoryComponent } from '../containers/overall-voucher-history/overall-voucher-history.component';
import { VoucherDetailComponent } from '../containers/voucher-detail/voucher-detail.component';
import { VoucherHistoryComponent } from '../containers/voucher-history/voucher-history.component';
import { ReportsVoucherComponent } from '../reports-voucher.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsVoucherComponent,
    children: [
      {
        path: '',
        component: OverallVoucherHistoryComponent,
      },
      {
        path: 'history/:id',
        component: VoucherDetailComponent,
      },
      {
        path: 'history',
        component: VoucherHistoryComponent,
      }
    ],
  },
];
