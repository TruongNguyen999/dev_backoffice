import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { ActivityListComponent } from './containers/activity-list/activity-list.component';
import { ReportsStaffActivitiesComponent } from './reports-staff-activities.component';

@NgModule({
  declarations: [
    ReportsStaffActivitiesComponent,
    ActivityListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule,
    TranslocoModule
  ]
})
export class ReportsStaffActivitiesModule { }
