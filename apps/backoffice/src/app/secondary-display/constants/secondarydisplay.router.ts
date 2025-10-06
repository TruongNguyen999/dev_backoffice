import { Routes } from '@angular/router';
import { SecondaryDisplayListComponent } from '../secondary-display-list/secondary-display-list.component';
import { SecondaryDisplayCreateComponent } from '../secondary-display-create/secondary-display-create.component';

export const routes: Routes = [
  { path: '', component: SecondaryDisplayListComponent },
  { path: 'create', component: SecondaryDisplayCreateComponent },
  { path: 'create/:id', component: SecondaryDisplayCreateComponent },
  { path: 'edit/:id', component: SecondaryDisplayCreateComponent },
  { path: 'detail/:id', component: SecondaryDisplayCreateComponent },
];
