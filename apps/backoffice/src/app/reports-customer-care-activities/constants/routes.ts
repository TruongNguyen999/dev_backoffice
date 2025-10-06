import { Routes } from '@angular/router';
import { ActivityListComponent } from '../containers/activity-list/activity-list.component';
import { ReportsCustomerCareActivitiesComponent } from '../reports-customer-care-activities.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsCustomerCareActivitiesComponent,
    children: [
      {
        path: '',
        component: ActivityListComponent,
      },
    ],
  },
];
