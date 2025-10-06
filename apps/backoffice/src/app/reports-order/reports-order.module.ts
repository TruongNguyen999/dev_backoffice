import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzInputModule, NzModalModule, NzSpinModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { OnlineOrdersComponent } from './containers/online-orders/online-orders.component';
import { ReportsOrderComponent } from './reports-order.component';

@NgModule({
  declarations: [ReportsOrderComponent, OnlineOrdersComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    NzCardModule,
    SharedModule,
    TranslocoModule,
    NzButtonModule,
    NzInputModule,
    NzModalModule,
    NzSpinModule,
  ],
})
export class ReportsOrderModule { }
