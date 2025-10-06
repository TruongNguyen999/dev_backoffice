import { Routes } from '@angular/router';
import { AdminCashMovementListComponent } from '../container/for-admin/list/admin-cash-movement-list.component';
import { ListSiteCashMovementComponent } from '../container/for-super-admin/list-site/list-site-cash-movement.component';
import { RedirectAdminGuard } from './redirect-admin.guard';

export const CASH_MOVEMENT_ROUTES: Routes = [
  {
    path: '',
    canActivate: [RedirectAdminGuard],
  },
  {
    path: 'list-admin',
    component: AdminCashMovementListComponent,
  },
  {
    path: 'list-super-admin',
    component: ListSiteCashMovementComponent,
  },
];
