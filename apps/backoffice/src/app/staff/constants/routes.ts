import { Routes } from '@angular/router';
import { CommissionListComponent } from '@bo/staff/containers/commission-list/commission-list.component';
import { CommissionSaveFormComponent } from '@bo/staff/containers/commission-save-form/commission-save-form.component';
import { CreateRoleComponent } from '@bo/staff/containers/create-role/create-role.component';
import { CreateStaffComponent } from '@bo/staff/containers/create-staff/create-staff.component';
import { PayrollDetailComponent } from '@bo/staff/containers/payroll-detail/payroll-detail.component';
import { RoleDetailsComponent } from '@bo/staff/containers/role-details/role-details.component';
import { RolesComponent } from '@bo/staff/containers/roles/roles.component';
import { ImportStaffsComponent } from '@bo/staff/containers/import-staffs/import-staffs.component';
import { StaffGroupComponent } from '@bo/staff/containers/staff-group/staff-group.component';
import { StaffListComponent } from '@bo/staff/containers/staff-list/staff-list.component';
import { WorkingHoursComponent } from '@bo/staff/containers/working-hours/working-hours.component';
import { StaffComponent } from '@bo/staff/staff.component';
import { PayrollListComponent } from '../containers/payroll-list/payroll-list.component';
import { UserListComponent } from '../containers/users/user-list.component';
import { EditRoleComponent } from '../containers/edit-role/edit-role.component';
import { CreateModuleComponent } from '../containers/module/create-module/create-module.component';
import { UserCreateComponent } from '../containers/users/user-create/user-create.component';
import { ModuleListComponent } from '../containers/module/module-list/module-list.component';
import { PermissionListComponent } from '../containers/permission/permission-list/permission-list.component';
import { CreatePermissionComponent } from '../containers/permission/create-permission/create-permission.component';
import { ModuleDetailComponent } from '../containers/module/module-detail/module-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: StaffComponent,
    children: [
      {
        path: '',
        component: StaffGroupComponent
      },
      {
        path: 'list',
        component: StaffListComponent
      },
      {
        path: 'create',
        component: CreateStaffComponent
      },
      {
        path: 'edit/:id',
        component: CreateStaffComponent
      },
      {
        path: 'import',
        component: ImportStaffsComponent
      },
      {
        path: 'roles',
        component: RolesComponent
      },
      {
        path: 'roles/create',
        component: EditRoleComponent
      },
      { 
        path: 'roles/edit/:id', 
        component: EditRoleComponent 
      },
      { 
        path: 'roles/detail/:id', 
        component: EditRoleComponent 
      },
      {
        path: 'working-hours',
        component: WorkingHoursComponent
      },
      {
        path: 'commission',
        children: [
          {
            path: '',
            component: CommissionListComponent
          },
          {
            path: 'create',
            component: CommissionSaveFormComponent
          },
          {
            path: 'detail/:id',
            component: CommissionSaveFormComponent
          }
        ]
      },
      {
        path: 'payroll',
        children: [
          {
            path: '',
            component: PayrollListComponent
          }
        ]
      },
      {
        path: 'user',
        children: [
          {
            path: '',
            component: UserListComponent
          },
          {
            path: 'create',
            component: UserCreateComponent
          },
          {
            path: 'create/:id',
            component: UserCreateComponent
          }
        ]
      },
      {
        path: 'module',
        children: [
          {
            path: '',
            component: ModuleListComponent
          },
          {
            path: 'create',
            component: CreateModuleComponent
          },
          {
            path: 'detail/:code',
            component: ModuleDetailComponent
          },
        ]
      },
      {
        path: 'permission',
        children: [
          {
            path: '',
            component: PermissionListComponent
          },
          {
            path: 'create',
            component: CreatePermissionComponent
          },
        ]
      },
    ]
  }
];
