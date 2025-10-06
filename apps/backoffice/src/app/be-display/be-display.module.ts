import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import {
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzEmptyModule,
  NzSpinModule,
  NzTabsModule, NzTagModule,
} from 'ng-zorro-antd';
import { BeDisplayComponent } from './be-display.component';
import { FeedbackQuestionChartComponent } from './components/feedback-question-chart/feedback-question-chart.component';
import { routes } from './constants/routes';
import { BeDisplayGroupsComponent } from './containers/be-display-groups/be-display-groups.component';
import { FeedbackHistoryComponent } from './containers/feedback-history/feedback-history.component';
import { FeedbackOverviewComponent } from './containers/feedback-overview/feedback-overview.component';
import { TimeClockComponent } from './containers/time-clock/time-clock.component';

@NgModule({
  declarations: [BeDisplayComponent, TimeClockComponent, BeDisplayGroupsComponent, FeedbackOverviewComponent, FeedbackHistoryComponent, FeedbackQuestionChartComponent],
  imports: [
    CommonModule,
    RouterModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    TranslocoModule,
    SharedModule,
    NzButtonModule,
    NzCardModule,
    NzTabsModule,
    NzEmptyModule,
    NzSpinModule,
    NzCheckboxModule,
    NzTagModule,
  ],
})
export class BeDisplayModule { }
