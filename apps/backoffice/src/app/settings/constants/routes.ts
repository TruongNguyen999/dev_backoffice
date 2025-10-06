import { Routes } from '@angular/router';
import { ECoffeeGuard } from '@bo/core/guards/ecoffee.guard';
import { TabContainerComponent } from '@bo/settings/containers/company-tab-container/tab-container.component';
import { LocationListComponent } from '@bo/settings/containers/location-list/location-list.component';
import { LocationTabContainerComponent } from '@bo/settings/containers/location-tab-container/location-tab-container.component';
import { SettingGroupComponent } from '@bo/settings/containers/setting-group/setting-group.component';
import { SettingsComponent } from '@bo/settings/settings.component';
import { SiteGroupsCreateComponent } from '../containers/site-groups-create/site-groups-create.component';
import { SiteGroupsDetailComponent } from '../containers/site-groups-detail/site-groups-detail.component';
import { SiteGroupsComponent } from '../containers/site-groups/site-groups.component';

export const routes: Routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
      {
        path: '',
        component: SettingGroupComponent,
        canActivate: [ECoffeeGuard],
      },
      {
        path: 'company',
        component: TabContainerComponent
      },
      {
        path: 'location',
        children: [
          {
            path: '',
            component: LocationListComponent
          },
          {
            path: ':id',
            component: LocationTabContainerComponent
          }
        ]
      },
      {
        path: 'site-groups',
        children: [
          {
            path: '',
            component: SiteGroupsComponent
          },
          {
            path: 'create',
            component: SiteGroupsCreateComponent
          },
          {
            path: ':id',
            component: SiteGroupsDetailComponent
          }
        ]
      }
    ]
  }
];
