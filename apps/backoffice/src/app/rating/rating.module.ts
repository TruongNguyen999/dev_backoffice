import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BeGridModule } from '@bepos/web-ui';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzRateModule, NzSpinModule } from 'ng-zorro-antd';
import { SumaryRatingSiteComponent } from './components/sumary-rating-site/sumary-rating-site.component';
import { routes } from './constants/routes';
import { RatingGroupsComponent } from './containers/rating-groups/rating-groups.component';
import { ReportComponent } from './containers/report/report.component';
import { SyncRatingComponent } from './containers/sync-rating/sync-rating.component';
import { RatingComponent } from './rating.component';

@NgModule({
  declarations: [RatingComponent, SyncRatingComponent, SumaryRatingSiteComponent, ReportComponent, RatingGroupsComponent],
  imports: [
    CommonModule,
    RouterModule,
    RouterModule.forChild(routes),
    NzIconModule,
    NzCardModule,
    NzRateModule,
    FormsModule,
    NzSpinModule,
    TranslocoModule,
    SharedModule,
    ReactiveFormsModule,
    BeGridModule,
    NzButtonModule,
  ],
})
export class RatingModule {
}
