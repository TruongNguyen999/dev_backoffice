import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule } from 'ng-zorro-antd';
import { VoucherHistoryTableComponent } from './components/voucher-history-table/voucher-history-table.component';
import { routes } from './constants/routes';
import { OverallVoucherHistoryComponent } from './containers/overall-voucher-history/overall-voucher-history.component';
import { VoucherDetailComponent } from './containers/voucher-detail/voucher-detail.component';
import { VoucherHistoryComponent } from './containers/voucher-history/voucher-history.component';
import { ReportsVoucherComponent } from './reports-voucher.component';

@NgModule({
  declarations: [
    ReportsVoucherComponent,
    OverallVoucherHistoryComponent,
    VoucherHistoryComponent,
    VoucherDetailComponent,
    VoucherHistoryTableComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    ReactiveFormsModule,
    NzButtonModule,
    TranslocoModule,
    SharedModule,
  ],
})
export class ReportsVoucherModule {}
