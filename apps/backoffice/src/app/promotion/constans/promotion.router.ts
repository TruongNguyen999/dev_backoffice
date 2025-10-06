import { Routes } from '@angular/router';
import { PromotionListComponent } from '../containers/promotion-list/promotion-list.component';
import { CreatePromotionComponent } from '../containers/create-promotion/create-promotion.component';
export const PROMOTION_ROUTES: Routes = [
  {
    path: 'list',
    component: PromotionListComponent,
  },
  {
    path: 'create',
    component: CreatePromotionComponent,
  },
];
