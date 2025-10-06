import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { RouterModule } from '@angular/router';
import {
  NzCardModule,
  NzCheckboxModule,
  NzDatePickerModule,
  NzDropDownModule,
  NzGridModule,
  NzIconModule,
  NzInputNumberModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTabsModule,
  NzTagModule,
  NzTimePickerModule,
} from 'ng-zorro-antd';
import { CASH_MOVEMENT_ROUTES } from './constants/routers';
import { AdminCashMovementListComponent } from './container/for-admin/list/admin-cash-movement-list.component';
import { CreateTicketComponent } from './container/for-admin/create-ticket/create-ticket.component';
import { ListSiteCashMovementComponent } from './container/for-super-admin/list-site/list-site-cash-movement.component';
import { SharedModule } from '@bo/shared/shared.module';
@NgModule({
  declarations: [
    AdminCashMovementListComponent,
    CreateTicketComponent,
    ListSiteCashMovementComponent,
  ],
  entryComponents: [CreateTicketComponent],
  imports: [
    NzModalModule,
    NzTabsModule,
    CommonModule,
    FormsModule,
    NzCardModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzInputModule,
    NzDatePickerModule,
    NzGridModule,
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
    NzRadioModule,
    NzSpinModule,
    NzUploadModule,
    NzDropDownModule,
    RouterModule.forChild(CASH_MOVEMENT_ROUTES),
    SharedModule
  ],
})
export class CashMovementModule { }
