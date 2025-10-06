import { Routes } from '@angular/router';
import { AppointmentComponent } from '../containers/appointment/appointment.component';
import { ReportsAppointmentComponent } from '../reports-appointment.component';
import { BookingByHourComponent } from '@bo/reports-appointment/containers/booking-by-hour/booking-by-hour.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsAppointmentComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: '/reports'
      },
      {
        path: 'reports',
        component: AppointmentComponent,
      },
      {
        path: 'reports/by-hour',
        component: BookingByHourComponent,
      }
    ]
  }
];
