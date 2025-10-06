import { Routes } from '@angular/router';
import { CustomerDetailsComponent } from '../containers/customer-details/customer-details.component';
import { CustomerImportComponent } from '../containers/customer-import/customer-import.component';
import { CustomerListComponent } from '../containers/customer-list/customer-list.component';
import { CustomersComponent } from '../customers.component';

export const routes: Routes = [
  {
    path: '',
    component: CustomersComponent,
    children: [
      {
        path: 'list',
        component: CustomerListComponent,
      },
      {
        path: 'import',
        component: CustomerImportComponent,
      },
      {
        path: 'd/:customerId',
        component: CustomerDetailsComponent,
      },
    ],
  },
];
