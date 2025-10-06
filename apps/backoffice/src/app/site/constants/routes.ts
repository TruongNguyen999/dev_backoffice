import { Routes } from '@angular/router';
import { CampaignDetailsComponent } from '@bo/marketing/containers/campaign-details/campaign-details.component';
import { CampaignSummaryComponent } from '@bo/marketing/containers/campaign-summary/campaign-summary.component';
import { CreateAutoCampaignComponent } from '@bo/marketing/containers/create-auto-campaign/create-auto-campaign.component';
import { CreateCampaignComponent } from '@bo/marketing/containers/create-campaign/create-campaign.component';
import { MarketingGroupComponent } from '@bo/marketing/containers/marketing-group/marketing-group.component';
import { SiteComponent } from '../site.component';
import { SiteListComponent } from '../containers/site-list/site-list.component';
import { SiteCreateComponent } from '../containers/site-create/site-create.component'; // Import SiteCreateComponent
import { SiteDetailsComponent } from '../containers/site-details/site-details.component';

export const routes: Routes = [
  {
    path: '',
    component: SiteComponent,
    children: [
      {
        path: '',
        children: [
          {
            path: 'list',
            component: SiteListComponent,
          },
          {
            path: '',
            component: SiteListComponent,
          },
          {
            path: 'news',
            loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule),
          },
          { path: 'detail/:id', component: SiteDetailsComponent },
          { path: 'create', component: SiteCreateComponent },
          { path: 'create/:id', component: SiteCreateComponent },
        ],
      },
    ],
  },
];