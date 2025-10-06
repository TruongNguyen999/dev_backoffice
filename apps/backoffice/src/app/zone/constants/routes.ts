import { Routes } from '@angular/router';
import { CampaignDetailsComponent } from '@bo/marketing/containers/campaign-details/campaign-details.component';
import { CampaignSummaryComponent } from '@bo/marketing/containers/campaign-summary/campaign-summary.component';
import { CreateAutoCampaignComponent } from '@bo/marketing/containers/create-auto-campaign/create-auto-campaign.component';
import { CreateCampaignComponent } from '@bo/marketing/containers/create-campaign/create-campaign.component';
import { MarketingGroupComponent } from '@bo/marketing/containers/marketing-group/marketing-group.component';
import {  ZoneListComponent } from '../containers/zone-list/zone-list.component';
import { ZoneComponent } from '../zone.component';
import { ZoneCreateComponent } from '../containers/zone-create/zone-create.component';

export const routes: Routes = [
  {
    path: '',
    component: ZoneComponent,
    children: [
      {
        path: '',
        children: [
          {
            path: 'list',
            component: ZoneListComponent,
          },
          {
            path: '',
            component: ZoneListComponent,
          },
          {
            path: 'news',
            loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule),
          },
          {
            path: 'create', // Add this route for SiteCreateComponent
            component: ZoneCreateComponent,
          },
        ],
      },
    ],
  },
];