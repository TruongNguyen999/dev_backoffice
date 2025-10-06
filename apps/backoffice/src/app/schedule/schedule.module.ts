import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { BaseScheduleDetailComponent } from '@bo/schedule/components/base-schedule-detail/base-schedule-detail.component';
import { ScheduleCreateComponent } from '@bo/schedule/containers/schedule-create/schedule-create.component';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { ScheduleModule as Ej2ScheduleModule } from '@syncfusion/ej2-angular-schedule';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzDropDownModule,
  NzIconModule,
  NzInputModule,
  NzPopconfirmModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule, NzSwitchModule,
  NzTagModule, NzToolTipModule,
} from 'ng-zorro-antd';
import { BookingDetailInfoComponent } from './components/booking-detail-info/booking-detail-info.component';
import { ScheduleDashboardCalendarComponent } from './components/schedule-dashboard-calendar/schedule-dashboard-calendar.component';
import { ScheduleDashboardListComponent } from './components/schedule-dashboard-list/schedule-dashboard-list.component';
import { SelectBookingCustomerComponent } from './components/select-booking-customer/select-booking-customer.component';
import { SelectBookingServicesFromPackageComponent } from './components/select-booking-services-from-package/select-booking-services-from-package.component';
import { SelectBookingServicesComponent } from './components/select-booking-services/select-booking-services.component';
import { SelectServiceRowComponent } from './components/select-service-row/select-service-row.component';
import { StaffAndTechnicianSelectComponent } from './components/staff-and-technician-select/staff-and-technician-select.component';
import { routes } from './constants/routes';
import { ReminderComponent } from './containers/reminder-create/reminder.component';
import { ScheduleDashboardComponent } from './containers/schedule-dashboard/schedule-dashboard.component';
import { ScheduleDetailComponent } from './containers/schedule-detail/schedule-detail.component';
import { ScheduleComponent } from './schedule.component';
import { ReminderListComponent } from './containers/reminder-list/reminder-list.component';

@NgModule({
  declarations: [
    ScheduleComponent,
    ScheduleDashboardComponent,
    ScheduleDetailComponent,
    SelectBookingCustomerComponent,
    SelectBookingServicesComponent,
    SelectBookingServicesFromPackageComponent,
    BookingDetailInfoComponent,
    ScheduleDashboardListComponent,
    ScheduleDashboardCalendarComponent,
    ScheduleDashboardListComponent,
    BookingDetailInfoComponent,
    ScheduleCreateComponent,
    BaseScheduleDetailComponent,
    StaffAndTechnicianSelectComponent,
    SelectServiceRowComponent,
    ReminderComponent,
    ReminderListComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    NzInputModule,
    NzSelectModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzRadioModule,
    NzCheckboxModule,
    Ej2ScheduleModule,
    NzIconModule,
    SharedModule,
    NzSpinModule,
    NzDropDownModule,
    NzIconModule,
    NzCheckboxModule,
    NzSpinModule,
    NzPopconfirmModule,
    NzRadioModule,
    NzSelectModule,
    NzTagModule,
    NzPopconfirmModule,
    CustomerControlsModule,
    NzSwitchModule,
    EditorModule,
    NzToolTipModule,
  ],
  providers: [
    {
      provide: TINYMCE_SCRIPT_SRC,
      useValue: 'tinymce/tinymce.min.js'
    }
  ]
})
export class ScheduleModule {
}
