import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import {
  NzButtonModule,
  NzDatePickerModule,
  NzInputModule,
  NzSelectModule,
  NzTableModule,
  NzCheckboxModule,
  NzTagModule,
  NzFormModule,
  NzSwitchModule,
  NzMessageModule,
  NzIconModule,
  NzTimePickerModule,
  NzInputNumberModule,
  NzModalModule,
  NzRadioModule,
  NzGridModule,
  NzTabsModule,
  NzSpinModule,
  NzPaginationModule,
} from 'ng-zorro-antd';
import { PromotionListComponent } from './containers/promotion-list/promotion-list.component';
import { RouterModule } from '@angular/router';
import { PROMOTION_ROUTES } from './constans/promotion.router';
import { CreatePromotionComponent } from './containers/create-promotion/create-promotion.component';
import { DetailPromotionComponent } from './containers/detail-promotion/detail-promotion.component';
import { SharedModule } from '@bo/shared/shared.module';

@NgModule({
  declarations: [
    PromotionListComponent,
    CreatePromotionComponent,
    DetailPromotionComponent,
  ],
  entryComponents: [DetailPromotionComponent, CreatePromotionComponent],
  exports: [CreatePromotionComponent],
  imports: [
    NzModalModule,
    NzTabsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzInputModule,
    NzDatePickerModule,
    NzGridModule,
    NzTimePickerModule,
    NzInputNumberModule,
    NzSelectModule,
    NzCheckboxModule,
    NzTableModule,
    NzTagModule,
    NzIconModule,
    NzFormModule,
    NzSwitchModule,
    NzMessageModule,
    NzRadioModule,
    NzSpinModule,
    NzPaginationModule,
    SharedModule,
    RouterModule.forChild(PROMOTION_ROUTES),
  ],
  bootstrap: [CreatePromotionComponent],
})
export class PromotionModule {}
