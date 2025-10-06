import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzIconModule,
  NzProgressModule,
  NzSpinModule,
} from 'ng-zorro-antd';
import { ImportComponent } from './import.component';



@NgModule({
  declarations: [ImportComponent],
  imports: [
    CommonModule,
    NzSpinModule,
    NzCardModule,
    TranslocoModule,
    NzIconModule,
    NzButtonModule,
    NzProgressModule,
    NzAlertModule,
  ],
  exports: [
    ImportComponent,
  ],
})
export class ImportModule { }
