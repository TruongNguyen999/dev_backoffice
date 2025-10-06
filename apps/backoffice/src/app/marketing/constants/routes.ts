import { Routes } from '@angular/router';
import { CampaignDetailsComponent } from '@bo/marketing/containers/campaign-details/campaign-details.component';
import { CampaignSummaryComponent } from '@bo/marketing/containers/campaign-summary/campaign-summary.component';
import { CreateAutoCampaignComponent } from '@bo/marketing/containers/create-auto-campaign/create-auto-campaign.component';
import { CreateCampaignComponent } from '@bo/marketing/containers/create-campaign/create-campaign.component';
import { MarketingGroupComponent } from '@bo/marketing/containers/marketing-group/marketing-group.component';
import { MarketingListComponent } from '@bo/marketing/containers/marketing-list/marketing-list.component';
import { MarketingComponent } from '../marketing.component';

export const routes: Routes = [
  {
    path: '',
    component: MarketingComponent,
    children: [
      {
        path: '',
        children: [
          {
            path: 'list',
            component: MarketingListComponent,
          },
          {
            path: '',
            component: MarketingGroupComponent,
          },
          {
            path: 'news',
            loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule),
          },
        ],
      },
      {
        path: 'create-campaign',
        component: CreateCampaignComponent
      },
      {
        path: 'create-auto-campaign',
        component: CreateAutoCampaignComponent
      },
      {
        path: 'summary/:id',
        component: CampaignSummaryComponent
      },
      {
        path: 'detail/:id',
        component: CampaignDetailsComponent
      },
      {
        path: 'clone/:id',
        component: CampaignDetailsComponent,
        data: {
          isClone: true
        }
      }
    ]
  }
];
