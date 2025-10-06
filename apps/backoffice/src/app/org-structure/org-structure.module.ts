import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OrgStructureComponent } from './org-structure.component';

// Ng Zorro modules
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { BrandListComponent } from './brand/brand-list/brand-list.component';
import { SitesListComponent } from './sites/sites-list/sites-list.component';
import { BusinessListComponent } from './business/business-list/business-list.component';
import { RouterModule } from '@angular/router';
import { ORG_STRUCTURE_ROUTES } from './constants/org-structure.router';
import {
  NzButtonModule,
  NzDatePickerModule,
  NzEmptyModule,
  NzInputNumberModule,
  NzModalModule,
  NzPaginationModule,
  NzRadioModule,
  NzSpinModule,
} from 'ng-zorro-antd';
import { TranslocoModule } from '@ngneat/transloco';
import { BusinessDetailsComponent } from './business/business-detail/business-detail.component';

@NgModule({
  declarations: [
    OrgStructureComponent,
    BrandListComponent,
    BusinessListComponent,
    SitesListComponent,
    BusinessDetailsComponent
  ],
  entryComponents: [
    OrgStructureComponent,
    BrandListComponent,
    BusinessListComponent,
    SitesListComponent,
  ],
  imports: [
    RouterModule.forChild(ORG_STRUCTURE_ROUTES),
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzRadioModule,
    NzTableModule,
    NzIconModule,
    NzInputModule,
    NzSelectModule,
    NzModalModule,
    TranslocoModule,
    NzTabsModule,
    NzSpinModule,
    NzPaginationModule,
    ReactiveFormsModule,

    NzInputNumberModule,
    NzDatePickerModule, // Add NzDatePickerModule here
    NzEmptyModule, // Add NzEmptyModule for empty state
  ],
  exports: [
    OrgStructureComponent,
    BrandListComponent,
    BusinessListComponent,
    SitesListComponent,
  ],
})
export class OrgStructureModule { }
