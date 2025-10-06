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
  NzCheckboxModule,
  NzDatePickerModule,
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
import { CUSTOMER_DEBT_ROUTES } from './constants/router';
import { CustomerDebtListComponent } from './container/customer-debt-list/customer-debt-list.component';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  entryComponents: [],
  declarations: [CustomerDebtListComponent],
  imports: [
    NzModalModule,
    NzTabsModule,
    CommonModule,
    FormsModule,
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
    TranslocoModule,
    RouterModule.forChild(CUSTOMER_DEBT_ROUTES),
  ],
  exports: [],
})
export class CustomerDebtModule {}
