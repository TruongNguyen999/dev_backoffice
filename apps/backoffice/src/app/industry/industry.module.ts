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
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzDatePickerModule,
  NzDropDownModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzModalModule, NzPopconfirmModule, NzProgressModule, NzRadioModule, NzSelectModule, NzSpinModule,
  NzSwitchModule,
  NzTableModule,
  NzTabsModule,
  NzTagModule,
  NzToolTipModule, NzTreeModule,
  NzTreeSelectModule,
  NzUploadModule,
} from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { IndustryComponent } from './industry.component';
import { IndustryProductGroupListComponent } from './containers/industry-product-group/industry-product-group-list/industry-product-group.component';
import { IndustryProductGroupFormComponent } from './containers/industry-product-group/industry-product-group-form/industry-product-group-form.component';
import { IndustryProductGroupDetailComponent } from './containers/industry-product-group/industry-product-group-detail/industry-product-group-detail.component';
import { IndustryProductListComponent } from './containers/industry-product/industry-product-list/industry-product.component';
import { IndustryProductFormComponent } from './containers/industry-product/industry-product-form/industry-product-form.component';
import { IndustryProductDetailComponent } from './containers/industry-product/industry-product-detail/industry-product-detail.component';
import { IndustryUnitListComponent } from './containers/industry-unit/industry-unit-list/industry-unit.component';
import { IndustryUnitFormComponent } from './containers/industry-unit/industry-unit-form/industry-unit-form.component';
import { IndustryTaxListComponent } from './containers/industry-tax/industry-tax-list/industry-tax.component';
import { IndustryTaxFormComponent } from './containers/industry-tax/industry-tax-form/industry-tax-form.component';
import { IndustryModalComponent} from './containers/industry-modal/industry-modal.component';

@NgModule({
  declarations: [
    IndustryComponent,
    IndustryProductGroupListComponent,
    IndustryProductGroupFormComponent,
    IndustryProductGroupDetailComponent,
    IndustryProductListComponent,
    IndustryProductFormComponent,
    IndustryProductDetailComponent,
    IndustryUnitListComponent,
    IndustryUnitFormComponent,
    IndustryTaxListComponent,
    IndustryTaxFormComponent,
    IndustryModalComponent
    // ProductsGroupComponent,
    // ImportProductsComponent,
    // ImportPackagesComponent,
    // UpdateProductsComponent,
    // ImportUpdateServiceComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule,
    NzInputModule,
    NzInputNumberModule,
    NzFormModule,
    NzIconModule,
    NzTabsModule,
    NzDatePickerModule,
    NzSelectModule,
    NzTreeSelectModule,
    NzSwitchModule,
    NzModalModule,
    NzUploadModule,
    NzCheckboxModule,
    NzDropDownModule,
    LabelPrinterModule,
    NzSpinModule,
    NzTreeModule,
    NzPopconfirmModule,
    NzToolTipModule,
    LazyLoadImageModule,
    NzProgressModule,
    NzAlertModule,
    NzTableModule,
    NzRadioModule,
    NzTagModule
  ],
  entryComponents: [IndustryModalComponent]
})
export class IndustryModule { }
