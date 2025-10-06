import { Routes } from '@angular/router';
import { RegisterInformationComponent } from '../containers/register-information-list/register-information-list.component';
import { RegisterInformationCreateComponent } from '../containers/register-information-create/register-information-create.component';
import { RegisterInformationDetailComponent } from '../containers/register-information-detail/register-information-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: RegisterInformationComponent,
  },
  {
    path: 'create',
    component: RegisterInformationCreateComponent,
  },
  {
    path: 'detail/:id',
    component: RegisterInformationDetailComponent,
  },
  {
    path: 'edit/:id',
    component: RegisterInformationCreateComponent,
  },
];
