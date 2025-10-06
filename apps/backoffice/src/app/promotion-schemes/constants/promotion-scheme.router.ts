import { Routes } from '@angular/router';
import { PromotionSchemesListComponent } from '../containers/promotion-schemes-list.component';
export const PROMOTION_SCHEMES_ROUTES: Routes = [
  {
    path: 'list',
    component: PromotionSchemesListComponent,
  },
];
