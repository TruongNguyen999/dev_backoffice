import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportEndDayComponent } from './report-end-day.component';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { REPOST_END_DAY_ROUTES } from './constants/router';
import { NzButtonModule, NzModalModule } from 'ng-zorro-antd';
import { SharedModule } from '@bo/shared/shared.module';

@NgModule({
  declarations: [ReportEndDayComponent],
  imports: [
    CommonModule,
    NzTableModule,
    NzSelectModule,
    NzDatePickerModule,
    NzFormModule,
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzTableModule,
    NzSelectModule,
    NzDatePickerModule,
    NzButtonModule,
    NzModalModule,
    SharedModule,
    RouterModule.forChild(REPOST_END_DAY_ROUTES),
  ],
  exports: [ReportEndDayComponent],
})
export class ReportEndDayModule {}
