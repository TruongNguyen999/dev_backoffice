import { Routes } from '@angular/router';
import { GrabMenuFormComponent } from '@bo/integration/containers/grab-menu-form/grab-menu-form.component';
import { IntegrationGroupsComponent } from '@bo/integration/containers/integration-groups/integration-groups.component';
import { MenuConfigurationComponent } from '@bo/integration/containers/menu-configuration/menu-configuration.component';
import { MenuListComponent } from '@bo/integration/containers/menu-list/menu-list.component';

export const routes: Routes = [
  {
    path: '',
    component: IntegrationGroupsComponent,
  },
  {
    path: 'menu',
    children: [
      {
        path: '',
        component: MenuListComponent,
      },
      {
        path: 'create',
        component: GrabMenuFormComponent,
      },
      {
        path: 'edit/:id',
        component: GrabMenuFormComponent,
      },
      {
        path: 'clone/:id',
        component: GrabMenuFormComponent,
        data: {
          isClone: true,
        },
      },

    ],
  },
  {
    path: 'configuration',
    component: MenuConfigurationComponent,
  },
];
