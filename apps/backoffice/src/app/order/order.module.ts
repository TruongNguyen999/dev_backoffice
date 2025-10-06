import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImportModule } from '@bo/import/import.module';
import { LabelPrinterModule } from '@bo/label-printer/label-printer.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import {
  NzButtonModule,
  NzCardModule,
  NzDatePickerModule,
  NzEmptyModule,
  NzIconModule,
  NzInputModule,
  NzMessageModule,
  NzModalModule,
  NzSelectModule,
  NzSpinModule,
  NzTableModule,
  NzToolTipModule,
  NzTreeModule,
} from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { OrderComponent } from './order.component';
import { OrderListComponent } from './containers/order-list/order-list.component';
import { BarcodeTicketListComponent } from './containers/barcode-list/barcode-ticket-list.component';
import { BarcodeTicketCreateComponent } from './containers/barcode-create/barcode-ticket-create.component';

@NgModule({
  declarations: [
    OrderComponent,
    OrderListComponent,
    BarcodeTicketListComponent,
    BarcodeTicketCreateComponent,
  ],
  entryComponents: [BarcodeTicketCreateComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    ImportModule,
    SharedModule,
    NzInputModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzIconModule,
    NzToolTipModule,
    LabelPrinterModule,
    NzModalModule,
    NzTreeModule,
    NzSpinModule,
    LazyLoadImageModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzInputModule,
    NzButtonModule,
    NzTableModule,
    NzDatePickerModule,
    NzSelectModule,
    NzModalModule,
    NzMessageModule,
    NzEmptyModule,
    SharedModule,
  ]
})
export class OrderModule {}
