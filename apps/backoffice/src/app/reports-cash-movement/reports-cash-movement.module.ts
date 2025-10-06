import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzInputModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { ReportsCashMovementComponent } from './reports-cash-movement.component';


@NgModule({
  declarations: [ReportsCashMovementComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    SharedModule,
    TranslocoModule,
    NzCardModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
  ],
})
export class ReportsCashMovementModule {
}
