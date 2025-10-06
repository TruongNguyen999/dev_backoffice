import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImportModule } from '@bo/import/import.module';
import { LabelPrinterModule } from '@bo/label-printer/label-printer.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import {
  NzButtonModule,
  NzCardModule,
  NzDatePickerModule,
  NzIconModule,
  NzInputModule,
  NzMessageModule,
  NzModalModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTableModule,
  NzToolTipModule,
  NzTreeModule,
  NzTabsModule,
} from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { SupplierComponent } from './supplier.component';
import { SupplierListComponent } from './containers/supplier-list/supplier-list.component';
import { SupplierDetailComponent } from './containers/supplier-detail/supplier-detail.component';
import { SupplierCreateOrEditComponent } from './containers/supplier-create-or-edit/supplier-create-or-edit.component';

@NgModule({
  declarations: [
    SupplierComponent,
    SupplierListComponent,
    SupplierDetailComponent,
    SupplierCreateOrEditComponent,
  ],
  entryComponents: [
    SupplierDetailComponent,
    SupplierCreateOrEditComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    ImportModule,
    SharedModule,
    NzInputModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzIconModule,
    NzToolTipModule,
    LabelPrinterModule,
    NzModalModule,
    NzTreeModule,
    NzSpinModule,
    LazyLoadImageModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzInputModule,
    NzButtonModule,
    NzTableModule,
    NzDatePickerModule,
    NzSelectModule,
    NzModalModule,
    NzMessageModule,
    NzSwitchModule,
    NzTabsModule
  ],
})
export class SupplierModule { }
