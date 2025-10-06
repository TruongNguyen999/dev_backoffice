import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BeGridModule, BePickersModule, FormRepeaterModule } from '@bepos/web-ui';
import { ImportModule } from '@bo/import/import.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import {
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzModalModule,
  NzPaginationModule,
  NzPopconfirmModule,
  NzRadioModule,
  NzSelectModule,
  NzSpinModule,
  NzSwitchModule,
  NzTableModule,
  NzTabsModule,
  NzTimePickerModule,
  NzToolTipModule,
  NzUploadModule,
  NzFormModule,
  NzTagModule, // Thêm module này
} from 'ng-zorro-antd';
import { BaseRolesDetailsComponent } from './components/base-roles-details/base-roles-details.component';
import { CreateAccountFormComponent } from './components/create-account-form/create-account-form.component';
import { EditAccountFormComponent } from './components/edit-account-form/edit-account-form.component';
import { GeneralFormComponent } from './components/general-form/general-form.component';
import { GenerateTimeShiftFormComponent } from './components/generate-time-shift-form/generate-time-shift-form.component';
import { IndividualReceiveAmountCommissionTableComponent } from './components/individual-receive-amount-commission-table/individual-receive-amount-commission-table.component';
import { IndividualServiceCommissionTableComponent } from './components/individual-service-commission-table/individual-service-commission-table.component';
import { SelectCommisionComponent } from './components/select-commision/select-commision.component';
import { SettingFormComponent } from './components/setting-form/setting-form.component';
import { WorkingHoursCalendarComponent } from './components/working-hours-calendar/working-hours-calendar.component';
import { routes } from './constants/routes';
import { CommissionListComponent } from './containers/commission-list/commission-list.component';
import { CommissionSaveFormComponent } from './containers/commission-save-form/commission-save-form.component';
import { CreateRoleComponent } from './containers/create-role/create-role.component';
import { CreateStaffComponent } from './containers/create-staff/create-staff.component';
import { ImportStaffsComponent } from './containers/import-staffs/import-staffs.component';
import { PayrollDetailComponent } from './containers/payroll-detail/payroll-detail.component';
import { PayrollListComponent } from './containers/payroll-list/payroll-list.component';
import { RoleDetailsComponent } from './containers/role-details/role-details.component';
import { RolesComponent } from './containers/roles/roles.component';
import { StaffGroupComponent } from './containers/staff-group/staff-group.component';
import { StaffListComponent } from './containers/staff-list/staff-list.component';
import { WorkingHoursComponent } from './containers/working-hours/working-hours.component';
import { FormatDatePipe } from './pipes/format-date.pipe';
import { MinuteToHourPipe } from './pipes/minute-to-hour.pipe';
import { MinuteToTimePipe } from './pipes/minute-to-time.pipe';
import { StaffComponent } from './staff.component';
import { SingleLocationReceiveAmountCommissionTableComponent } from './components/single-location-receive-amount-commission-table/single-location-receive-amount-commission-table.component';
import { AllLocationReceiveAmountCommissionTableComponent } from './components/all-location-receive-amount-commission-table/all-location-receive-amount-commission-table.component';
import { IndividualRevenueCommissionTableComponent } from './components/individual-revenue-commission-table/individual-revenue-commission-table.component';
import { UserListComponent } from './containers/users/user-list.component';
import { BaseRolesPermissionsComponent } from './components/base-roles-permissions/base-roles-permissions.component';
import { BaseRolesAssignPermissionComponent } from './components/base-roles-assign-permission/base-roles-assign-permission.component';
import { EditRoleComponent } from './containers/edit-role/edit-role.component';
import { CreateModuleComponent } from './containers/module/create-module/create-module.component';
import { UserCreateComponent } from './containers/users/user-create/user-create.component';
import { ModuleListComponent } from './containers/module/module-list/module-list.component';
import { PermissionListComponent } from './containers/permission/permission-list/permission-list.component';
import { CreatePermissionComponent } from './containers/permission/create-permission/create-permission.component';
import { ModuleDetailComponent } from './containers/module/module-detail/module-detail.component';

@NgModule({
  declarations: [
    StaffComponent,
    StaffListComponent,
    CreateStaffComponent,
    StaffGroupComponent,
    GeneralFormComponent,
    SettingFormComponent,
    CreateAccountFormComponent,
    EditAccountFormComponent,
    RolesComponent,
    RoleDetailsComponent,
    CreateRoleComponent,
    CreateModuleComponent,
    BaseRolesDetailsComponent,
    EditRoleComponent,
    BaseRolesPermissionsComponent,
    BaseRolesAssignPermissionComponent,
    ImportStaffsComponent,
    WorkingHoursComponent,
    WorkingHoursCalendarComponent,
    FormatDatePipe,
    GenerateTimeShiftFormComponent,
    MinuteToTimePipe,
    MinuteToHourPipe,
    CommissionListComponent,
    CommissionSaveFormComponent,
    SelectCommisionComponent,
    PayrollListComponent,
    PayrollDetailComponent,
    IndividualServiceCommissionTableComponent,
    IndividualReceiveAmountCommissionTableComponent,
    SingleLocationReceiveAmountCommissionTableComponent,
    AllLocationReceiveAmountCommissionTableComponent,
    IndividualRevenueCommissionTableComponent,
    UserListComponent,
    UserCreateComponent,
    ModuleListComponent,
    PermissionListComponent,
    CreatePermissionComponent,
    ModuleDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    RouterModule.forChild(routes),
    NzTabsModule,
    TranslocoModule,
    ReactiveFormsModule,
    NzInputModule,
    SharedModule,
    NzCardModule,
    NzButtonModule,
    NzUploadModule,
    NzIconModule,
    NzInputNumberModule,
    NzModalModule,
    NzSpinModule,
    NzSwitchModule,
    NzCheckboxModule,
    NzPopconfirmModule,
    ImportModule,
    BeGridModule,
    FormRepeaterModule,
    NzTimePickerModule,
    BePickersModule,
    NzRadioModule,
    NzTableModule,
    NzPaginationModule,
    NzSelectModule,
    NzSpinModule,
    NzIconModule,
    NzToolTipModule,
    NzFormModule,
    NzTagModule
  ],
})
export class StaffModule { }