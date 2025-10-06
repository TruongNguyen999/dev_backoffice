import { Routes } from '@angular/router';
import { ActivityListComponent } from '../containers/activity-list/activity-list.component';
import { ReportsStaffActivitiesComponent } from '../reports-staff-activities.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsStaffActivitiesComponent,
    children: [
      {
        path: '',
        component: ActivityListComponent,
      },
    ],
  },
];
