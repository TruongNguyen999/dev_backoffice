import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzDatePickerModule,
  NzDrawerModule,
  NzDropDownModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzMessageModule,
  NzModalModule,
  NzPopconfirmModule,
  NzProgressModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzStepsModule,
  NzSwitchModule,
  NzTableModule,
  NzTabsModule,
  NzTagModule,
  NzTimePickerModule,
  NzToolTipModule,
  NzTreeModule,
  NzTreeSelectModule,
  NzUploadModule,
} from 'ng-zorro-antd';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import { LabelPrinterModule } from '@bo/label-printer/label-printer.module';
import { routes } from './constants/routes';
import { SiteComponent } from './site.component';
import { SiteListComponent } from './containers/site-list/site-list.component';
import { SiteDetailsComponent } from './containers/site-details/site-details.component';
import { SiteCreateComponent } from './containers/site-create/site-create.component';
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

@NgModule({
  declarations: [
    SiteComponent,
    SiteListComponent,
    SiteDetailsComponent,
    SiteCreateComponent,
    BaseCreateCampaignComponent,
    OverviewCreateCampaignComponent,
    TargetCreateCampaignComponent,
    ChannelCreateCampaignComponent,
    PreviewConfirmCreateCampaignComponent,
    DiscountTypesComponent,
    ExpiryOnComponent,
    ExpiryAfterComponent,
    ExpiryIntervalComponent,
    AutomationExpiryOnComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedModule,
    CustomerControlsModule,
    LabelPrinterModule,
    LazyLoadImageModule,
    EditorModule,
    NzAlertModule,
    NzButtonModule,
    NzCardModule,
    NzCheckboxModule,
    NzDatePickerModule,
    NzDropDownModule,
    NzFormModule,
    NzIconModule,
    NzInputModule,
    NzInputNumberModule,
    NzMessageModule,
    NzModalModule,
    NzPopconfirmModule,
    NzProgressModule,
    NzRadioModule,
    NzSelectModule,
    NzSpinModule,
    NzStepsModule,
    NzSwitchModule,
    NzTableModule,
    NzTabsModule,
    NzTagModule,
    NzTimePickerModule,
    NzToolTipModule,
    NzTreeModule,
    NzTreeSelectModule,
    NzUploadModule,
    NzDrawerModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [{ provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }],
})
export class SiteModule { }