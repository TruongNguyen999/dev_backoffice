import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  NzPopconfirmModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzStepsModule,
  NzSwitchModule,
  NzTagModule,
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
import { ZoneListComponent } from './containers/zone-list/zone-list.component';
import { ZoneComponent } from './zone.component';
import { ZoneCreateComponent } from './containers/zone-create/zone-create.component';

@NgModule({
  declarations: [
    ZoneComponent,
    ZoneListComponent,
    BaseCreateCampaignComponent,
    OverviewCreateCampaignComponent,
    TargetCreateCampaignComponent,
    ChannelCreateCampaignComponent,
    PreviewConfirmCreateCampaignComponent,
    DiscountTypesComponent,
    ExpiryOnComponent,
    ExpiryAfterComponent,
    ExpiryIntervalComponent,
    ZoneCreateComponent,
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
    NzPopconfirmModule,
    NzToolTipModule,
    NzTagModule,
    NzAlertModule,
    NzSelectModule,
    NzFormModule,
    EditorModule, // Already imported
  ],
  providers: [
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }, // Provide the TinyMCE script path
  ],
})
export class ZoneModule {}