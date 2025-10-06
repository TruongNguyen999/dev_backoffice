import { Routes } from '@angular/router';
import { ReportGroupsComponent } from '../containers/report-groups/report-groups.component';
import { ReportsComponent } from '../reports.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsComponent,
    children: [
      {
        path: '',
        component: ReportGroupsComponent,
      },
      {
        path: 'sale',
        loadChildren: () => import('@bo/reports-sale/reports-sale.module')
            .then(m => m.ReportsSaleModule)
      },
      {
        path: 'inventory',
        loadChildren: () => import('@bo/reports-inventory/reports-inventory.module')
          .then(m => m.ReportsInventoryModule)
      },
      {
        path: 'appointment',
        loadChildren: () => import('@bo/reports-appointment/reports-appointment.module')
          .then(m => m.ReportsAppointmentModule)
      },
      {
        path: 'gift-card',
        loadChildren: () => import('@bo/reports-gift-card/reports-gift-card.module')
          .then(m => m.ReportsGiftCardModule)
      },
      {
        path: 'payments',
        loadChildren: () => import('@bo/reports-payment/reports-payment.module')
          .then(m => m.ReportsPaymentModule)
      },
      {
        path: 'staff-activities',
        loadChildren: () => import('@bo/reports-staff-activities/reports-staff-activities.module').then(m => m.ReportsStaffActivitiesModule)
      },
      {
        path: 'customer-care-activities',
        loadChildren: () => import('@bo/reports-customer-care-activities/reports-customer-care-activities.module').then(m => m.ReportsCustomerCareActivitiesModule)
      },
      {
        path: 'vouchers',
        loadChildren: () => import('@bo/reports-voucher/reports-voucher.module').then(m => m.ReportsVoucherModule)
      },
      {
        path: 'orders',
        loadChildren: () => import('@bo/reports-order/reports-order.module').then(m => m.ReportsOrderModule)
      },
      {
        path: 'api-logs',
        loadChildren: () => import('@bo/reports-api-logs/reports-api-logs.module').then(m => m.ReportsApiLogsModule)
      },
      {
        path: 'cash-movement',
        loadChildren: () => import('@bo/reports-cash-movement/reports-cash-movement.module').then(m => m.ReportsCashMovementModule)
      },
    ]
  }
];
