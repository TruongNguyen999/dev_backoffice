import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { routes } from '@bo/integration/constants/routes';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import {
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzEmptyModule,
  NzIconModule,
  NzInputModule,
  NzModalModule,
  NzSpinModule,
  NzStepsModule,
  NzTableModule,
  NzTabsModule,
  NzTreeModule,
  NzToolTipModule,
  NzTooltipBaseComponent,
} from 'ng-zorro-antd';
import { CategoryFormDialogComponent } from './components/add-category-form-dialog/add-category-form-dialog.component';
import { EditCategoryFormDialogComponent } from './components/edit-category-form-dialog/edit-category-form-dialog.component';
import { MenuPreviewComponent } from './components/menu-preview/menu-preview.component';
import { ProductFormDialog } from './components/product-form-dialog/product-form-dialog';
import { SectionFormDialogComponent } from './components/section-form-dialog/section-form-dialog.component';
import { GrabMenuFormComponent } from './containers/grab-menu-form/grab-menu-form.component';
import { IntegrationGroupsComponent } from './containers/integration-groups/integration-groups.component';
import { MenuListComponent } from './containers/menu-list/menu-list.component';
import { IntegrationComponent } from './integration.component';
import { MenuConfigurationComponent } from './containers/menu-configuration/menu-configuration.component';
import { MenuSiteConfigurationDialogComponent } from './components/menu-site-configuration-dialog/menu-site-configuration-dialog.component';

@NgModule({
  declarations: [
    IntegrationComponent,
    IntegrationGroupsComponent,
    ProductFormDialog,
    GrabMenuFormComponent,
    SectionFormDialogComponent,
    CategoryFormDialogComponent,
    EditCategoryFormDialogComponent,
    MenuPreviewComponent,
    MenuListComponent,
    MenuConfigurationComponent,
    MenuSiteConfigurationDialogComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    NzTabsModule,
    NzButtonModule,
    NzIconModule,
    SharedModule,
    ReactiveFormsModule,
    NzModalModule,
    NzCheckboxModule,
    LazyLoadImageModule,
    NzTableModule,
    NzSpinModule,
    NzTreeModule,
    NzEmptyModule,
    NzInputModule,
    NzStepsModule,
    NzToolTipModule,
  ],
})
export class IntegrationModule {}
