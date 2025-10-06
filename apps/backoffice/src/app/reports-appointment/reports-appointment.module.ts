import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzInputModule, NzTableModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { AppointmentComponent } from './containers/appointment/appointment.component';
import { ReportsAppointmentComponent } from './reports-appointment.component';
import { BookingByHourComponent } from '@bo/reports-appointment/containers/booking-by-hour/booking-by-hour.component';



@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    TranslocoModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzTableModule,
    NzCardModule
  ],
  declarations: [
    ReportsAppointmentComponent,
    AppointmentComponent,
    BookingByHourComponent
  ]
})
export class ReportsAppointmentModule { }
