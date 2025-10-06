import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NzInputModule } from 'ng-zorro-antd/input';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzCardModule } from 'ng-zorro-antd/card';
import { ProductEcomComponent } from './container/product/product-ecom.component';
import { RouterModule } from '@angular/router';
import { ECOM } from './constants/ecom.router';
import { ReceiptEcomComponent } from './container/receipt/receipt-ecom.component';
import { MonitorEcomComponent } from './container/monitor/monitor-ecom.component';
import {
  NzCheckboxModule,
  NzFormModule,
  NzModalModule,
  NzPaginationModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzToolTipModule,
} from 'ng-zorro-antd';
import { OrderEcomComponent } from './container/monitor/order/order-ecom.compoent';
import { DetailOrderEcomComponent } from './container/monitor/detail/detail-order-ecom.compoent';
import { SitesEcomComponent } from './container/monitor/sites/sites-ecom.component';
import { OrderReturnEcomComponent } from './container/monitor/order-return/order-return-ecom.component';

@NgModule({
  declarations: [
    ProductEcomComponent,
    ReceiptEcomComponent,
    MonitorEcomComponent,
    OrderEcomComponent,
    DetailOrderEcomComponent,
    SitesEcomComponent,
    OrderReturnEcomComponent,
  ],
  entryComponents: [DetailOrderEcomComponent],
  imports: [
    NzPaginationModule,
    NzCardModule,
    NzDatePickerModule,
    NzButtonModule,
    NzInputModule,
    NzTableModule,
    NzIconModule,
    NzSelectModule,
    NzModalModule,
    NzToolTipModule,
    NzCheckboxModule,
    NzSwitchModule,
    NzFormModule,
    NzSpinModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(ECOM),
  ],
  exports: [
    ProductEcomComponent,
    ReceiptEcomComponent,
    MonitorEcomComponent,
    OrderEcomComponent,
    DetailOrderEcomComponent,
    SitesEcomComponent,
    OrderReturnEcomComponent,
  ],
})
export class EcomModule {}
