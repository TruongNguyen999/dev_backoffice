import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzPopconfirmModule,
  NzRadioModule,
  NzSpinModule,
  NzStepsModule,
  NzSwitchModule,
  NzTableModule,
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
import { CampaignDetailsComponent } from './containers/campaign-details/campaign-details.component';
import { CampaignSummaryComponent } from './containers/campaign-summary/campaign-summary.component';
import { CreateAutoCampaignComponent } from './containers/create-auto-campaign/create-auto-campaign.component';
import { CreateCampaignComponent } from './containers/create-campaign/create-campaign.component';
import { MarketingGroupComponent } from './containers/marketing-group/marketing-group.component';
import { MarketingListComponent } from './containers/marketing-list/marketing-list.component';
import { MarketingComponent } from './marketing.component';

@NgModule({
  declarations: [
    MarketingComponent,
    MarketingListComponent,
    CreateCampaignComponent,
    CreateAutoCampaignComponent,
    BaseCreateCampaignComponent,
    OverviewCreateCampaignComponent,
    TargetCreateCampaignComponent,
    ChannelCreateCampaignComponent,
    PreviewConfirmCreateCampaignComponent,
    DiscountTypesComponent,
    ExpiryOnComponent,
    ExpiryAfterComponent,
    ExpiryIntervalComponent,
    MarketingGroupComponent,
    CampaignSummaryComponent,
    CampaignDetailsComponent,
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
    NzButtonModule,
    NzInputNumberModule,
    NzSwitchModule,
    CustomerControlsModule,
    NzSpinModule,
    NzRadioModule,
    EditorModule,
    NzPopconfirmModule,
    NzToolTipModule,
    NzTagModule,
    NzAlertModule,
    NzTableModule,
    FormsModule,
    NzCheckboxModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: 'marketing',
    },
    {
      provide: TINYMCE_SCRIPT_SRC,
      useValue: 'tinymce/tinymce.min.js',
    },
  ],
})
export class MarketingModule {}
