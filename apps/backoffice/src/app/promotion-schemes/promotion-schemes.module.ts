import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { NzMenuModule } from 'ng-zorro-antd/menu';

// Ng Zorro Modules
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { PromotionSchemesListComponent } from './containers/promotion-schemes-list.component';
import { RouterModule } from '@angular/router';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { PROMOTION_SCHEMES_ROUTES } from './constants/promotion-scheme.router';

@NgModule({
  declarations: [PromotionSchemesListComponent],
  imports: [
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzIconModule,
    NzPaginationModule,
    RouterModule.forChild(PROMOTION_SCHEMES_ROUTES),
    NzTableModule,
    NzSelectModule,
    NzMenuModule,
    NzDropDownModule,
  ],
  exports: [PromotionSchemesListComponent],
})
export class PromotionSchemesModule {}
