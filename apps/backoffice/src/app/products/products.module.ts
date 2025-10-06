import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImportModule } from '@bo/import/import.module';
import { LabelPrinterModule } from '@bo/label-printer/label-printer.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import {
  NzButtonModule,
  NzCardModule,
  NzIconModule,
  NzInputModule,
  NzModalModule, NzSpinModule,
  NzToolTipModule, NzTreeModule,
} from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { ImportPackagesComponent } from './containers/import-packages/import-packages.component';
import { ImportProductsComponent } from './containers/import-products/import-products.component';
import { ImportServicesComponent } from './containers/import-services/import-services.component';
import { ProductsGroupComponent } from './containers/products-group/products-group.component';
import { UpdateProductsComponent } from './containers/update-products/update-products.component';
import { ProductsComponent } from './products.component';
import { ImportUpdateServiceComponent } from './containers/import-update-service/import-update-service.component';


@NgModule({
  declarations: [
    ProductsComponent,
    ImportServicesComponent,
    ProductsGroupComponent,
    ImportProductsComponent,
    ImportPackagesComponent,
    UpdateProductsComponent,
    ImportUpdateServiceComponent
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
  ],
})
export class ProductsModule { }
