import { Routes } from '@angular/router';
import { GiftCardDetailComponent } from '../containers/gift-card-detail/gift-card-detail.component';
import { GiftCardHistoryComponent } from '../containers/gift-card-history/gift-card-history.component';
import { MyGcAtMyStoreComponent } from '../containers/my-gc-at-my-store/my-gc-at-my-store.component';
import { MyGcAtOtherStoresDetailComponent } from '../containers/my-gc-at-other-stores-detail/my-gc-at-other-stores-detail.component';
import { MyGcAtOtherStoresComponent } from '../containers/my-gc-at-other-stores/my-gc-at-other-stores.component';
import { OtherGcAtMyStoreDetailComponent } from '../containers/other-gc-at-my-store-detail/other-gc-at-my-store-detail.component';
import { OtherGcAtMyStoreComponent } from '../containers/other-gc-at-my-store/other-gc-at-my-store.component';
import { ReportsGiftCardComponent } from '../reports-gift-card.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsGiftCardComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: '/reports'
      },
      {
        path: 'gc-history',
        component: GiftCardHistoryComponent
      },
      {
        path: 'gc-history/:id',
        component: GiftCardDetailComponent
      },
      {
        path: 'my-gift-card-at-my-store',
        component: MyGcAtMyStoreComponent
      },
      {
        path: 'my-gift-card-at-other-stores-overall',
        component: MyGcAtOtherStoresComponent
      },
      {
        path: 'other-gift-card-at-my-store-overall',
        component: OtherGcAtMyStoreComponent
      },
      {
        path: 'my-gift-card-at-other-stores-detail',
        component: MyGcAtOtherStoresDetailComponent
      },
      {
        path: 'other-gift-card-at-my-store-detail',
        component: OtherGcAtMyStoreDetailComponent
      }
    ]
  }
];
