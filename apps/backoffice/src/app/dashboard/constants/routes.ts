import { Routes } from '@angular/router';
import { PERMISSION } from '@bo/core/constants/permissions';
import { PermissionGuard } from '@bo/core/guards/permission.guard';
import { CompareRevenueComponent } from '../containers/compare-revenue/compare-revenue.component';
import { DashboardComponent } from '../dashboard.component';

export const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DashboardComponent,
      },
      {
        path: 'compare-revenue',
        component: CompareRevenueComponent
      },
    ]
  },

];
