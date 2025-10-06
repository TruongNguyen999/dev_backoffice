import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzSelectModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { OnholdSaleByTypeComponent } from './containers/onhold-sale-by-type/onhold-sale-by-type.component';
import { OnholdSalesComponent } from './containers/onhold-sales/onhold-sales.component';
import { ReportsOnholdSalesComponent } from './reports-onhold-sales.component';

@NgModule({
  declarations: [ReportsOnholdSalesComponent, OnholdSalesComponent, OnholdSaleByTypeComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzSelectModule,
    NzButtonModule,
    NzIconModule,
    NzCardModule
  ]
})
export class ReportsOnholdSalesModule { }
