import { Routes } from '@angular/router';
import { BeDisplayComponent } from '@bo/be-display/be-display.component';
import { BeDisplayGroupsComponent } from '@bo/be-display/containers/be-display-groups/be-display-groups.component';
import { FeedbackHistoryComponent } from '@bo/be-display/containers/feedback-history/feedback-history.component';
import { FeedbackOverviewComponent } from '@bo/be-display/containers/feedback-overview/feedback-overview.component';
import { TimeClockComponent } from '@bo/be-display/containers/time-clock/time-clock.component';
import { PERMISSION } from '@bo/core/constants/permissions';
import { PermissionGuard } from '@bo/core/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    component: BeDisplayComponent,
    canActivate: [PermissionGuard],
    data: {
      permissions: [PERMISSION.CAN_ACCESS_BO_BEDISPLAY],
      redirectUrl: 'dashboard',
    },
    children: [
      {
        path: '',
        component: BeDisplayGroupsComponent,
      },
      {
        path: 'time-clock',
        component: TimeClockComponent,
      },
      {
        path: 'feedback-history',
        component: FeedbackHistoryComponent,
      },
      {
        path: 'feedback-overview',
        component: FeedbackOverviewComponent,
      },
    ],
  },
];
