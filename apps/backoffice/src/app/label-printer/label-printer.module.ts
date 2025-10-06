import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzModalModule } from 'ng-zorro-antd';
import { LabelPrinterComponent } from './label-printer.component';



@NgModule({
  declarations: [LabelPrinterComponent],
  exports: [
    LabelPrinterComponent
  ],
  imports: [
    CommonModule,
    NzModalModule,
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule
  ]
})
export class LabelPrinterModule { }
