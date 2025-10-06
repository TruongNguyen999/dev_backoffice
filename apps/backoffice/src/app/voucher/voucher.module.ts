import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  NzButtonModule,
  NzDatePickerModule,
  NzInputModule,
  NzSelectModule,
  NzTableModule,
  NzCheckboxModule,
  NzTagModule,
  NzFormModule,
  NzSwitchModule,
  NzMessageModule,
  NzIconModule,
  NzTimePickerModule,
  NzInputNumberModule,
  NzModalModule,
  NzMessageService,
} from 'ng-zorro-antd';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';

import { VoucherListComponent } from './containers/voucher-list/voucher-list.component';
import { CreateVoucherComponent } from './containers/create-voucher/create-voucher.component';
import { VOUCHER_ROUTES } from './constants/voucher.routes';
import { VoucherDetailComponent } from './containers/detail-voucher/voucher-detail.component';

@NgModule({
  declarations: [
    VoucherListComponent,
    CreateVoucherComponent,
    VoucherDetailComponent,
  ],
  imports: [
    NzModalModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(VOUCHER_ROUTES),
    NzButtonModule,
    NzInputModule,
    NzDatePickerModule,
    NzTimePickerModule,
    NzInputNumberModule,
    NzSelectModule,
    NzCheckboxModule,
    NzTableModule,
    NzTagModule,
    NzIconModule,
    NzFormModule,
    NzSwitchModule,
    NzMessageModule,
    NzPaginationModule,
  ],
  entryComponents: [
    VoucherListComponent,
    CreateVoucherComponent,
    VoucherDetailComponent,
  ],
})
export class VoucherModule {}
