import { Routes } from '@angular/router';
import { ECoffeeGuard } from '@bo/core/guards/ecoffee.guard';
import { ProductListComponent } from '../../inventory/containers/product-list/product-list.component';
import { IndustryComponent } from '../industry.component';
import { IndustryProductGroupListComponent } from '../containers/industry-product-group/industry-product-group-list/industry-product-group.component';
import { IndustryProductGroupFormComponent } from '../containers/industry-product-group/industry-product-group-form/industry-product-group-form.component';
import { IndustryProductGroupDetailComponent } from '../containers/industry-product-group/industry-product-group-detail/industry-product-group-detail.component';
import { IndustryProductListComponent } from '../containers/industry-product/industry-product-list/industry-product.component';
import { IndustryProductFormComponent } from '../containers/industry-product/industry-product-form/industry-product-form.component';
import { IndustryProductDetailComponent } from '../containers/industry-product/industry-product-detail/industry-product-detail.component';
import { IndustryUnitListComponent } from '../containers/industry-unit/industry-unit-list/industry-unit.component';
import { IndustryTaxListComponent } from '../containers/industry-tax/industry-tax-list/industry-tax.component';

export const routes: Routes = [
  {
    path: '',
    component: IndustryComponent,
    children: [
      {
        path: "product-groups",
        children: [
          {
            path: '',
            component: IndustryProductGroupListComponent
          },
          {
            path: 'detail/:id',
            component: IndustryProductGroupDetailComponent
          },
          {
            path: 'create',
            component: IndustryProductGroupFormComponent,
          },
          {
            path: 'update/:id',
            component: IndustryProductGroupFormComponent,
          },
        ]
      },

      {
        path: 'products',
        children: [
          {
            path: '',
            component: IndustryProductListComponent
          },
          {
            path: 'detail/:id',
            component: IndustryProductDetailComponent
          },
          {
            path: 'create',
            component: IndustryProductFormComponent,
          },
          {
            path: 'update/:id',
            component: IndustryProductFormComponent,
          },
        ]
      },

      {
        path: 'units',
        component: IndustryUnitListComponent
      },

      {
        path: 'taxes',
        component: IndustryTaxListComponent
      }
    ]
  }
];
