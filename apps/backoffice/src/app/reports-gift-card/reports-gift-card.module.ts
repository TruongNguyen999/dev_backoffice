import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule, NzCardModule, NzIconModule, NzInputModule, NzRadioModule, NzTableModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { GiftCardDetailComponent } from './containers/gift-card-detail/gift-card-detail.component';
import { GiftCardHistoryComponent } from './containers/gift-card-history/gift-card-history.component';
import { MyGcAtMyStoreComponent } from './containers/my-gc-at-my-store/my-gc-at-my-store.component';
import { MyGcAtOtherStoresDetailComponent } from './containers/my-gc-at-other-stores-detail/my-gc-at-other-stores-detail.component';
import { MyGcAtOtherStoresComponent } from './containers/my-gc-at-other-stores/my-gc-at-other-stores.component';
import { OtherGcAtMyStoreDetailComponent } from './containers/other-gc-at-my-store-detail/other-gc-at-my-store-detail.component';
import { OtherGcAtMyStoreComponent } from './containers/other-gc-at-my-store/other-gc-at-my-store.component';
import { ReportsGiftCardComponent } from './reports-gift-card.component';

@NgModule({
  declarations: [
    ReportsGiftCardComponent,
    GiftCardHistoryComponent,
    GiftCardDetailComponent,
    MyGcAtOtherStoresComponent,
    MyGcAtMyStoreComponent,
    OtherGcAtMyStoreComponent,
    MyGcAtOtherStoresDetailComponent,
    OtherGcAtMyStoreDetailComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    SharedModule,
    NzInputModule,
    NzIconModule,
    TranslocoModule,
    NzButtonModule,
    NzCardModule,
    NzTableModule,
    NzRadioModule,
  ]
})
export class ReportsGiftCardModule { }
