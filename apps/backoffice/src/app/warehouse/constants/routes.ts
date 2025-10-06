import { Routes } from '@angular/router';
import { CampaignDetailsComponent } from '@bo/marketing/containers/campaign-details/campaign-details.component';
import { CampaignSummaryComponent } from '@bo/marketing/containers/campaign-summary/campaign-summary.component';
import { CreateAutoCampaignComponent } from '@bo/marketing/containers/create-auto-campaign/create-auto-campaign.component';
import { CreateCampaignComponent } from '@bo/marketing/containers/create-campaign/create-campaign.component';
import { MarketingGroupComponent } from '@bo/marketing/containers/marketing-group/marketing-group.component';
import {WarehouseListComponent } from '../containers/warehouse-list/warehouse-list.component';
import { WarehouseCreateComponent } from '../containers/warehouse-create/warehouse-create.component'; // Import SiteCreateComponent
import { WarehouseDetailComponent } from '../containers/warehouse-details/warehouse-details.component';
import { WarehouseComponent } from '../warehouse.component';

export const routes: Routes = [
  {
    path: '',
    component: WarehouseComponent,
    children: [
      {
        path: '',
        children: [
          {
            path: 'list',
            component: WarehouseListComponent,
          },
          {
            path: '',
            component: WarehouseListComponent,
          },
          {
            path: 'news',
            loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule),
          },
          {
            path: 'create', // Add this route for SiteCreateComponent
            component: WarehouseCreateComponent,
          },
         { path: 'create/:id', component: WarehouseCreateComponent },
         { path: 'warehouse-detail/:id', component: WarehouseDetailComponent },
        ],
      },
    ],
  },
];