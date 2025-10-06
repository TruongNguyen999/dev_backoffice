import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { PaymentMethodListComponent } from './containers/list/payment-method-list.component';
import { RouterModule } from '@angular/router';
import { PAYMENT_METHOD_ROUTES } from './constants/payment-method.router';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { PaymentMethodCreateComponent } from './containers/create/payment-method-create.component';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { PaymentMethodUpdateComponent } from './containers/update/payment-method-update.component';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzSpinModule } from 'ng-zorro-antd/spin';

@NgModule({
  declarations: [
    PaymentMethodListComponent,
    PaymentMethodCreateComponent,
    PaymentMethodUpdateComponent,
  ],
  entryComponents: [PaymentMethodCreateComponent, PaymentMethodUpdateComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(PAYMENT_METHOD_ROUTES),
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
  ],
  exports: [
    PaymentMethodListComponent,
    PaymentMethodCreateComponent,
    PaymentMethodUpdateComponent,
  ],
})
export class PaymentMethodModule {}
