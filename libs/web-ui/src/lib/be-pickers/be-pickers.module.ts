
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { NzDatePickerModule } from 'ng-zorro-antd';
import { WeekPickerComponent } from './components/week-picker/week-picker.component';
import { WeekFormatPipe } from './pipes/week-format.pipe';

const COMPONENTS = [WeekPickerComponent];
const PIPES = [WeekFormatPipe];

@NgModule({
  declarations: [...COMPONENTS, ...PIPES],
  exports: [...COMPONENTS],
  imports: [
    CommonModule,
    NzDatePickerModule,
    ReactiveFormsModule,
    TranslocoModule
  ]
})
export class BePickersModule { }
