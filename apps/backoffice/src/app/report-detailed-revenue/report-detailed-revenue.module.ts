import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { ReportDetailedRevenueComponent } from './report-detailed-revenue.component';
import { RouterModule } from '@angular/router';
import { REPOST_DETAILED_REVENUE_ROUTES } from './constants/router';
import { NzFormModule, NzSpinModule } from 'ng-zorro-antd';
import { SharedModule } from '@bo/shared/shared.module';

@NgModule({
  declarations: [ReportDetailedRevenueComponent],
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    ReactiveFormsModule,
    NzDatePickerModule,
    NzSelectModule,
    NzCardModule,
    NzTableModule,
    NzDropDownModule,
    NzIconModule,
    NzSpinModule,
    SharedModule,
    RouterModule.forChild(REPOST_DETAILED_REVENUE_ROUTES),
  ],
  exports: [ReportDetailedRevenueComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportDetailedRevenueModule { }
