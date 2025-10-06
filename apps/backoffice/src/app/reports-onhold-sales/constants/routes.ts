import { Routes } from '@angular/router';
import { OnholdSaleByTypeComponent } from '@bo/reports-onhold-sales/containers/onhold-sale-by-type/onhold-sale-by-type.component';
import { OnholdSalesComponent } from '../containers/onhold-sales/onhold-sales.component';

export const routes: Routes = [{
  path: '',
  children: [
    {
      path: '',
      pathMatch: 'full',
      component: OnholdSalesComponent
    },
    {
      path: 'site/:site_id/:onhold_type',
      component: OnholdSaleByTypeComponent
    }
  ]
}];
