import { Routes } from '@angular/router';
import { ECoffeeGuard } from '@bo/core/guards/ecoffee.guard';
import { SupplierListComponent } from '../containers/supplier-list/supplier-list.component';
import { SupplierComponent } from '../supplier.component';

export const routes: Routes = [
  {
    path: '',
    component: SupplierComponent,
    children: [
      {
        path: 'list',
        component: SupplierListComponent
      },
      // {
      //   path: 'printBarcode',
      //   component: BarcodeTicketListComponent
      // },
    ]
  }
];
