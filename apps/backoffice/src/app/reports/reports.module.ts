import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DualBoxModule } from '@bepos/web-ui';
import { TranslocoModule } from '@ngneat/transloco';
import { NzCardModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { ReportGroupsComponent } from './containers/report-groups/report-groups.component';
import { ReportsComponent } from './reports.component';

@NgModule({
  imports: [
    CommonModule,
    DualBoxModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule
  ],
  declarations: [ReportsComponent, ReportGroupsComponent],
})
export class ReportsModule { }
