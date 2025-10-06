import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BeGridModule } from '@bepos/web-ui';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzInputModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { ActivityListComponent } from './containers/activity-list/activity-list.component';
import { ReportsCustomerCareActivitiesComponent } from './reports-customer-care-activities.component';

@NgModule({
  declarations: [ReportsCustomerCareActivitiesComponent, ActivityListComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    NzCardModule,
    ReactiveFormsModule,
    TranslocoModule,
    NzButtonModule,
    BeGridModule,
    NzInputModule,
  ],
})
export class ReportsCustomerCareActivitiesModule {}
