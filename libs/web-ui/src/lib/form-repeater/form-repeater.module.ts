import { CommonModule, registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import vi from '@angular/common/locales/vi';
import { NgModule } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { NzIconModule } from 'ng-zorro-antd';
import { RepeaterContentItemTemplate } from './directives/repeater.directive';
import { FormRepeaterComponent } from './form-repeater.component';


registerLocaleData(en);
registerLocaleData(vi);

const DIRECTIVES = [RepeaterContentItemTemplate];
const COMPONENTS = [FormRepeaterComponent];

@NgModule({
  declarations: [...COMPONENTS, ...DIRECTIVES],
  exports: [...COMPONENTS, ...DIRECTIVES],
  imports: [
    CommonModule,
    NzIconModule,
    TranslocoModule,
  ]
})
export class FormRepeaterModule { }
