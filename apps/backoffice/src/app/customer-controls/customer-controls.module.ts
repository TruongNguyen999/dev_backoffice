import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@bo/shared/shared.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import {
  NzButtonModule,
  NzCheckboxModule, NzCollapseModule,
  NzIconModule,
  NzInputModule,
  NzModalModule,
  NzSpinModule
} from 'ng-zorro-antd';
import { CustomerFiltersComponent } from './components/customer-filters/customer-filters.component';
import { CustomerFormComponent } from './components/customer-form/customer-form.component';
import { ExtendFieldsComponent } from './components/extend-fields/extend-fields.component';

@NgModule({
  declarations: [CustomerFormComponent, ExtendFieldsComponent, CustomerFiltersComponent],
  exports: [
    CustomerFormComponent,
    CustomerFiltersComponent
  ],
  imports: [
    CommonModule,
    NzModalModule,
    TranslocoModule,
    NzButtonModule,
    SharedModule,
    ReactiveFormsModule,
    NzInputModule,
    NzSpinModule,
    NzCheckboxModule,
    NzIconModule,
    NzCollapseModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: 'crm'
    }
  ],
})
export class CustomerControlsModule { }
