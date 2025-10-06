import { Routes } from '@angular/router';
import { ReminderComponent } from '../containers/reminder-create/reminder.component';
import { ReminderListComponent } from '../containers/reminder-list/reminder-list.component';
import { ScheduleCreateComponent } from '../containers/schedule-create/schedule-create.component';
import { ScheduleDashboardComponent } from '../containers/schedule-dashboard/schedule-dashboard.component';
import { ScheduleDetailComponent } from '../containers/schedule-detail/schedule-detail.component';
import { ScheduleComponent } from '../schedule.component';

export const routes: Routes = [
  {
    path: '',
    component: ScheduleComponent,
    children: [
      {
        path: '',
        component: ScheduleDashboardComponent
      },
      {
        path: 'create',
        component: ScheduleCreateComponent
      },
      {
        path: 'reminder/create',
        component: ReminderComponent
      },
      {
        path: 'reminder',
        component: ReminderListComponent
      },
      {
        path: 'detail/:id',
        component: ScheduleDetailComponent
      }
    ]
  }
];
