import { Routes } from '@angular/router';
import { BrandListComponent } from '../containers/brand-list/brand-list.component';
import { BrandCreateComponent } from '../containers/brand-create/brand-create.component';

export const routes: Routes = [
  { path: '', component: BrandListComponent }, // Default route
  { path: 'list', component: BrandListComponent },
  { path: 'create', component: BrandCreateComponent },
  { path: 'create/:id', component: BrandCreateComponent }, // From template [routerLink]="['/brand/create', row['id']]"
  { path: 'clone/:id', component: BrandCreateComponent }, // From template [routerLink]="['/brand/clone', row['id']]"
  { path: 'news', loadChildren: () => import('@bo/news/news.module').then(m => m.NewsModule) },
];