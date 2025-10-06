import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { PaymentsHistoryComponent } from './containers/payments-history/payments-history.component';
import { PaymentsOverallComponent } from './containers/payments-overall/payments-overall.component';
import { ReportsPaymentComponent } from './reports-payment.component';

@NgModule({
  declarations: [
    ReportsPaymentComponent,
    PaymentsOverallComponent,
    PaymentsHistoryComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    SharedModule,
    TranslocoModule,
    NzButtonModule,
    NzCardModule
  ]
})
export class ReportsPaymentModule { }
