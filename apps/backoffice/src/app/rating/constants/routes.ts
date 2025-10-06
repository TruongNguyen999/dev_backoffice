import { Routes } from '@angular/router';
import { RatingGroupsComponent } from '@bo/rating/containers/rating-groups/rating-groups.component';
import { ReportComponent } from '../containers/report/report.component';
import { SyncRatingComponent } from '../containers/sync-rating/sync-rating.component';
import { RatingComponent } from '../rating.component';

export const routes: Routes = [
  {
    path: '',
    component: RatingComponent,
    children: [
      {
        path: '',
        component: RatingGroupsComponent,
      },
      {
        path: 'sync',
        component: SyncRatingComponent,
      },
      {
        path: 'report',
        component: ReportComponent,
      },
    ]
  }
];
