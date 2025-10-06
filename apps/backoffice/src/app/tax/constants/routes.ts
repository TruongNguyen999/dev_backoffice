import { Routes } from '@angular/router';

import { TaxListComponent } from '../containers/tax-list/tax-list.component';
import { TaxCreateComponent } from '../containers/tax-create/tax-create.component';
import { TaxDetailComponent } from '../containers/tax-details/tax-details.component';
import { TaxComponent } from '../tax.component';

export const routes: Routes = [
  {
    path: '',
    component: TaxComponent,
    children: [
      {
        path: '',
        children: [
          {
            path: 'list',
            component: TaxListComponent,
          },
          {
            path: '',
            component: TaxListComponent,
          },
          {
            path: 'news',
            loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule),
          },
          {
            path: 'create',
            component: TaxCreateComponent,
          },
          { path: 'create/:id', component: TaxCreateComponent },
          { path: 'tax-detail/:id', component: TaxDetailComponent },
        ],
      },
    ],
  },
];