import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzInputModule, NzPopconfirmModule, NzSelectModule, NzSpinModule, NzSwitchModule } from 'ng-zorro-antd';
import { CashBookComponent } from './cash-book.component';
import { CashbookFormComponent } from './components/cashbook-form/cashbook-form.component';
import { routes } from './constants/routes';
import { CashBookHistoryComponent } from './containers/cash-book-history/cash-book-history.component';
import { EditCashbookFormComponent } from './containers/edit-cashbook-form/edit-cashbook-form.component';
import { TakingDetailComponent } from './containers/taking-detail/taking-detail.component';
import { CreateCashbookFormComponent } from './containers/create-cashbook-form/create-cashbook-form.component';

@NgModule({
  declarations: [
    CashBookComponent,
    CashBookHistoryComponent,
    CashbookFormComponent,
    TakingDetailComponent,
    CreateCashbookFormComponent,
    EditCashbookFormComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    SharedModule,
    TranslocoModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzCardModule,
    NzSpinModule,
    NzSelectModule,
    NzSwitchModule,
    NzPopconfirmModule
  ]
})
export class CashBookModule { }
