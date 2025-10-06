import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzMessageModule,
  NzModalModule,
  NzNotificationModule,
  NzPopconfirmModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzStepsModule,
  NzSwitchModule,
  NzTagModule,
  NzTableModule, // Add this import for nz-table
  NzTimePickerModule,
  NzToolTipModule,
} from 'ng-zorro-antd';
import { BaseCreateCampaignComponent } from './components/base-create-campaign/base-create-campaign.component';
import { ChannelCreateCampaignComponent } from './components/channel-create-campaign/channel-create-campaign.component';
import { AutomationExpiryOnComponent } from './components/form-controls/automation-expiry-on/automation-expiry-on.component';
import { DiscountTypesComponent } from './components/form-controls/discount-types/discount-types.component';
import { ExpiryAfterComponent } from './components/form-controls/expiry-after/expiry-after.component';
import { ExpiryIntervalComponent } from './components/form-controls/expiry-interval/expiry-interval.component';
import { ExpiryOnComponent } from './components/form-controls/expiry-on/expiry-on.component';
import { OverviewCreateCampaignComponent } from './components/overview-create-campaign/overview-create-campaign.component';
import { PreviewConfirmCreateCampaignComponent } from './components/preview-confirm-create-campaign/preview-confirm-create-campaign.component';
import { TargetCreateCampaignComponent } from './components/target-create-campaign/target-create-campaign.component';
import { routes } from './constants/routes';
import { WarehouseListComponent } from './containers/warehouse-list/warehouse-list.component';
import { WarehouseComponent } from './warehouse.component';
import { WarehouseCreateComponent } from './containers/warehouse-create/warehouse-create.component';
import { WarehouseDetailComponent } from './containers/warehouse-details/warehouse-details.component';
import { WarehouseDetailsComponent } from './containers/warehouse-detail/warehouse-details.component';

@NgModule({
  declarations: [
    WarehouseComponent,
    WarehouseListComponent,
    WarehouseDetailComponent,
    WarehouseDetailsComponent,
    BaseCreateCampaignComponent,
    OverviewCreateCampaignComponent,
    TargetCreateCampaignComponent,
    ChannelCreateCampaignComponent,
    PreviewConfirmCreateCampaignComponent,
    DiscountTypesComponent,
    ExpiryOnComponent,
    ExpiryAfterComponent,
    ExpiryIntervalComponent,
    WarehouseCreateComponent,
    AutomationExpiryOnComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule,
    NzInputModule,
    NzCardModule,
    NzIconModule,
    NzStepsModule,
    NzInputNumberModule,
    NzSwitchModule,
    CustomerControlsModule,
    NzSpinModule,
    NzRadioModule,
    EditorModule,
    NzPopconfirmModule,
    NzToolTipModule,
    NzTimePickerModule,
    NzTagModule,
    NzAlertModule,
    NzMessageModule,
    NzSelectModule,
    NzFormModule,
    NzModalModule,
    NzNotificationModule,
    NzTableModule, // Add NzTableModule here
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // Keep if needed for custom elements, otherwise remove
})
export class WarehouseModule {}