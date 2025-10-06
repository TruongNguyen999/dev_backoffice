import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccessComponent } from './access.component';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { RouterModule } from '@angular/router';
import { ACCESS_ROUTER } from './constants/access-company.router';
import {
  NzEmptyModule,
  NzIconModule,
  NzInputModule,
  NzPaginationModule,
  NzSelectModule,
} from 'ng-zorro-antd';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [AccessComponent],
  entryComponents: [AccessComponent],
  imports: [
    CommonModule,
    FormsModule,

    // NgZorro modules
    NzInputModule,
    NzIconModule,
    NzSelectModule,
    NzCardModule,
    NzEmptyModule,
    NzPaginationModule,
    RouterModule.forChild(ACCESS_ROUTER),
  ],
  exports: [AccessComponent],
})
export class AccessModule {}
