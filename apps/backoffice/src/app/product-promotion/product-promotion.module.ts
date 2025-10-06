import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { ProductPromotionListComponent } from './contants/list/product-promotion-list.component';
import { RouterModule } from '@angular/router';
import { PRODUCT_PROMOTION_ROUTES } from './containers/product-promotion.router';
import {
  NzCardModule,
  NzCheckboxModule,
  NzEmptyModule,
  NzFormModule,
  NzGridModule,
  NzInputNumberModule,
  NzMessageModule,
  NzModalModule,
  NzRadioModule,
  NzSwitchModule,
  NzTabsModule,
  NzTimePickerModule,
} from 'ng-zorro-antd';
import { CreateProductPromotionComponent } from './contants/create/create-product-promotion.component';

@NgModule({
  declarations: [
    ProductPromotionListComponent,
    CreateProductPromotionComponent,
  ],
  entryComponents: [CreateProductPromotionComponent],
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
    NzEmptyModule,
    NzTagModule,
    NzIconModule,
    NzFormModule,
    NzSwitchModule,
    NzMessageModule,
    NzCardModule,
    NzRadioModule,
    RouterModule.forChild(PRODUCT_PROMOTION_ROUTES),
  ],
  exports: [ProductPromotionListComponent],
})
export class ProductPromotionModule {}
