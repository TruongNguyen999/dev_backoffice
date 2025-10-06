import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Ng Zorro modules
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { BrandListComponent } from './brand/brand-list/brand-list.component';
import { SitesListComponent } from './sites/sites-list/sites-list.component';
import { RouterModule } from '@angular/router';
import { CPT_STRUCTURE_ROUTES } from './constants/cpt-structure.router';
import {
  NzButtonModule,
  NzModalModule,
  NzPaginationModule,
  NzRadioModule,
  NzSpinModule,
} from 'ng-zorro-antd';
import { TranslocoModule } from '@ngneat/transloco';
import { CptStructureComponent } from './cpt-structure.component';

@NgModule({
  declarations: [CptStructureComponent, BrandListComponent, SitesListComponent],
  entryComponents: [
    CptStructureComponent,
    BrandListComponent,
    SitesListComponent,
  ],
  imports: [
    RouterModule.forChild(CPT_STRUCTURE_ROUTES),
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
  ],
  exports: [CptStructureComponent, BrandListComponent, SitesListComponent],
})
export class CptStructureModule {}
