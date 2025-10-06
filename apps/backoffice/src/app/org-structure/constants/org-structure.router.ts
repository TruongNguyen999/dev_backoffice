import { Routes } from '@angular/router';
import { OrgStructureComponent } from '../org-structure.component';
import { BusinessDetailsComponent } from '../business/business-detail/business-detail.component';
export const ORG_STRUCTURE_ROUTES: Routes = [
  {
    path: 'list',
    component: OrgStructureComponent,
  },
  {
    path: 'business/:id',
    component: BusinessDetailsComponent,
  },
];
