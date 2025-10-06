import { Routes } from '@angular/router';
import { SiteGroupCreateComponent } from '../containers/site-group-create/site-group-create.component';
import { SiteGroupDetailsComponent } from '../containers/site-group-details/site-group-details.component';

export const routes: Routes = [
  { path: 'detail/:id', component: SiteGroupDetailsComponent },
  { path: 'create', component: SiteGroupCreateComponent },
  { path: 'create/:id', component: SiteGroupCreateComponent }, // From template [routerLink]="['/brand/create', row['id']]"
  { path: 'clone/:id', component: SiteGroupCreateComponent }, // From template [routerLink]="['/brand/clone', row['id']]"
  { path: 'news', loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule) },
];