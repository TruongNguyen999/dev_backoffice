import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { EditorModule } from '@tinymce/tinymce-angular';
import {
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzIconModule,
  NzInputModule,
  NzPopconfirmModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTabsModule,
  NzUploadModule,
} from 'ng-zorro-antd';
import { BookingToolsFormComponent } from './components/booking-tools-form/booking-tools-form.component';
import { LocationGeneralSettingComponent } from './components/location-general-setting/location-general-setting.component';
import { LocationItemComponent } from './components/location-item/location-item.component';
import { LocationMobileAppSettingComponent } from './components/location-mobile-app-setting/location-mobile-app-setting.component';
import { MobileAppComponent } from './components/mobile-app/mobile-app.component';
import { OnlineBookingComponent } from './components/online-booking/online-booking.component';
import { routes } from './constants/routes';
import { TabContainerComponent } from './containers/company-tab-container/tab-container.component';
import { LocationListComponent } from './containers/location-list/location-list.component';
import { LocationTabContainerComponent } from './containers/location-tab-container/location-tab-container.component';
import { SettingGroupComponent } from './containers/setting-group/setting-group.component';
import { SettingsComponent } from './settings.component';
import { OnlineButtonConfigComponent } from './components/online-button-config/online-button-config.component';
import { ConnectThirdPartyComponent } from './components/connect-third-party/connect-third-party.component';
import { ReportSettingsComponent } from './components/report-settings/report-settings.component';
import { SiteGroupsComponent } from './containers/site-groups/site-groups.component';
import { SiteGroupsCreateComponent } from './containers/site-groups-create/site-groups-create.component';
import { SiteGroupsDetailComponent } from './containers/site-groups-detail/site-groups-detail.component';
import { SitesCreateComponent } from './containers/sites-create/sites-create.component';

@NgModule({
  declarations: [
    SettingsComponent,
    OnlineBookingComponent,
    TabContainerComponent,
    OnlineBookingComponent,
    BookingToolsFormComponent,
    MobileAppComponent,
    SettingGroupComponent,
    LocationListComponent,
    LocationItemComponent,
    LocationTabContainerComponent,
    LocationGeneralSettingComponent,
    LocationMobileAppSettingComponent,
    OnlineButtonConfigComponent,
    ReportSettingsComponent,
    ConnectThirdPartyComponent,
    SiteGroupsComponent,
    SiteGroupsCreateComponent,
    SiteGroupsDetailComponent,
    SitesCreateComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzInputModule,
    NzSelectModule,
    TranslocoModule,
    NzCardModule,
    NzSwitchModule,
    FormsModule,
    NzButtonModule,
    NzTabsModule,
    SharedModule,
    ReactiveFormsModule,
    NzPopconfirmModule,
    NzCheckboxModule,
    NzUploadModule,
    NzIconModule,
    NzSpinModule,
    NzRadioModule,
    EditorModule,
  ],
})
export class SettingsModule {}
