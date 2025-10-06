import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { ReportControlListComponent } from './containers/list/report-control-list.component';
import { RouterModule } from '@angular/router';
import { REPOST_CONTROL_ROUTES } from './constants/router';
import { NzModalModule } from 'ng-zorro-antd';

@NgModule({
  declarations: [ReportControlListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzTableModule,
    NzSelectModule,
    NzDatePickerModule,
    NzButtonModule,
    NzModalModule,
    RouterModule.forChild(REPOST_CONTROL_ROUTES),
  ],
  entryComponents: [ReportControlListComponent],
  exports: [ReportControlListComponent],
})
export class ReportControlModule {}
