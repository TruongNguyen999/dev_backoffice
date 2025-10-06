import { Routes } from '@angular/router';
import { ECoffeeGuard } from '@bo/core/guards/ecoffee.guard';
import { ImportPackagesComponent } from '../containers/import-packages/import-packages.component';
import { ImportProductsComponent } from '../containers/import-products/import-products.component';
import { ImportServicesComponent } from '../containers/import-services/import-services.component';
import { ProductsGroupComponent } from '../containers/products-group/products-group.component';
import { ProductListComponent } from '../../inventory/containers/product-list/product-list.component';
import { UpdateProductsComponent } from '../containers/update-products/update-products.component';
import { ImportUpdateServiceComponent } from '../containers/import-update-service/import-update-service.component';
import { ProductsComponent } from '../products.component';

export const routes: Routes = [
  {
    path: '',
    component: ProductsComponent,
    children: [
      {
        path: '',
        component: ProductsGroupComponent
      },
      {
        path: 'import-services',
        component: ImportServicesComponent,
        canActivate: [ECoffeeGuard]
      },
      {
        path: 'import-products',
        component: ImportProductsComponent,
        canActivate: [ECoffeeGuard]

      },
      {
        path: 'import-packages',
        component: ImportPackagesComponent,
        canActivate: [ECoffeeGuard]
      },
      {
        path: 'update-products',
        component: UpdateProductsComponent,
        canActivate: [ECoffeeGuard]
      },
      {
        path: 'list',
        component: ProductListComponent
      },
      {
        path: 'update-services',
        component: ImportUpdateServiceComponent,
        canActivate: [ECoffeeGuard]
      },
    ]
  }
];
