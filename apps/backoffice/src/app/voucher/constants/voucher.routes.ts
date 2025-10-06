import { Routes } from '@angular/router';
import { VoucherListComponent } from '../containers/voucher-list/voucher-list.component';
export const VOUCHER_ROUTES: Routes = [
  {
    path: 'list',
    component: VoucherListComponent,
  },
];
