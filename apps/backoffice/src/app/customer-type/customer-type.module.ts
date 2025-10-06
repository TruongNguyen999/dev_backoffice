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
import { CUSTOMER_TYPE_ROUTES } from './constants/routers';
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
import { CustomerTypeCreateComponent } from './container/create/customer-type-create.component';
import { CustomerTypeListComponent } from './container/list/customer-type-list.component';

@NgModule({
  entryComponents: [CustomerTypeCreateComponent],
  declarations: [CustomerTypeListComponent, CustomerTypeCreateComponent],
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
    RouterModule.forChild(CUSTOMER_TYPE_ROUTES),
  ],
  exports: [CustomerTypeListComponent, CustomerTypeCreateComponent],
})
export class CustomerTypeModule { }
