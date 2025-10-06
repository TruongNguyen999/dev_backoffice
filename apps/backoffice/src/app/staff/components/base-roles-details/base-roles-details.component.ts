import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { IRole } from '@bepos/models-v1';
import { StaffService } from '@bo/core/services/data/staff.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { forkJoin, of } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-base-roles-details',
  templateUrl: './base-roles-details.component.html',
  styleUrls: ['./base-roles-details.component.scss'],
})
export class BaseRolesDetailsComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue;
  selectedRole = {};

  modules: any[];
  permissions: any[];
  role_permissions: any[];

  formGroup: FormGroup;
  get name() {
    return this.formGroup.get('name') as FormControl;
  }
  get id() {
    return this.formGroup.get('id') as FormControl;
  }
  assigned_staff = 0;
  isVisibleAddPermission: boolean;

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router,
  ) {
    this.formGroup = this.fb.group({
      id: [null],

      name: [null, Validators.required],
      description: [null],

      active: [1],

      modules:  [null],
      module_permissions:  [null],
    });
  }

  ngOnInit() {
    forkJoin([
      this.staffService.getModules({}),
      this.staffService.getPermissions({}),
      this.pendingValue && this.pendingValue.id
        ? this.staffService.getRolePermissions(this.pendingValue.id, {})
        : of({ data: { Permissions: [], meta: null } }),
    ])
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(
        (res: any) => {
          const res_modules = res[0];
          if (res_modules && res_modules.data) {
            this.modules = res_modules.data.Modules || [];
          } else {
            this.message.success(
              this.transloco.translate('Không lấy được danh sách Modules'),
            );
          }

          const res_permissions = res[1];
          if (res_permissions && res_permissions.data) {
            this.permissions = res_permissions.data.Permissions || [];
          } else {
            this.message.success(
              this.transloco.translate('Không lấy được danh sách Permissions'),
            );
          }

          const res_role_permissions = res[2];
          if (res_role_permissions && res_role_permissions.data) {
            this.role_permissions = res_role_permissions.data.modules || [];
            this.checkedPermissionIds = this.role_permissions.map(p => p.id);
          } else {
            this.message.success(
              this.transloco.translate(
                'Không lấy được danh sách Permissions cho Role',
              ),
            );
          }
          console.log('role_permissions:', this.role_permissions);
        },
        err => {
          this.message.success(this.transloco.translate(err));
        },
      );
  }

  // Check một quyền có được chọn không
  isPermissionChecked(moduleId: string, permissionId: string): boolean {
    return this.role_permissions.includes(permissionId);
  }

  // Bật/tắt một quyền
  onTogglePermission(moduleId: string, permissionId: string, checked: boolean) {
    if (checked) {
      if (!this.checkedPermissionIds.includes(permissionId)) {
        this.checkedPermissionIds.push(permissionId);
      }
    } else {
      this.checkedPermissionIds = this.checkedPermissionIds.filter(
        id => id !== permissionId,
      );
    }
  }
  // Danh sách ID quyền được check (theo role_permissions)
  checkedPermissionIds: string[] = [];

  getPermissionsByModule(moduleId: string) {
    return this.permissions.filter(p => p.module_id === moduleId);
  }
  // Check nếu tất cả các quyền trong module đã được chọn
  isAllPermissionsChecked(moduleId: string): boolean {
    const perms = this.getPermissionsByModule(moduleId).map(p => p.id);
    return (
      perms.every(id => this.checkedPermissionIds.includes(id)) &&
      perms.length > 0
    );
  }

  // Bật/tắt tất cả quyền trong module
  onToggleModule(moduleId: string, checked: boolean) {
    const perms = this.getPermissionsByModule(moduleId).map(p => p.id);
    if (checked) {
      // Thêm tất cả nếu chưa có
      perms.forEach(id => {
        if (!this.checkedPermissionIds.includes(id)) {
          this.checkedPermissionIds.push(id);
        }
      });
    } else {
      // Gỡ bỏ tất cả quyền của module
      this.checkedPermissionIds = this.checkedPermissionIds.filter(
        id => !perms.includes(id),
      );
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if ('pendingValue' in changes) {
      this.patchPendingValue();
    }
  }

  patchPendingValue() {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id,

        name: this.pendingValue.name,
        description: this.pendingValue.description,

        //active: this.pendingValue.active,
      });
      this.assigned_staff = this.pendingValue.assigned_staff || 0;
    }
  }

  onSave() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { id, name, description, active } = this.formGroup.getRawValue();

    const request: IRole = {
      name,
      description,
      //active: !!active ? 1 : 0,
      //permissions: this.options.filter(o => o.checked).map(o => o.value)
    };

    if (!!id) {
      request.id = id;
    }

    this.isLoading = true;
    if (request.id) {
      this.staffService
        .updateRole(request.id, request)
        .pipe(finalize(() => (this.isLoading = false)))
        .subscribe(res => {
          if (res && res.data) {
            this.router.navigateByUrl(`/staff/roles/${res.data['id']}`);
          }
        });
    } else {
      this.staffService
        .createRole(request)
        .pipe(finalize(() => (this.isLoading = false)))
        .subscribe(res => {
          if (res && res.data) {
            this.router.navigateByUrl(`/staff/roles/${res.data['id']}`);
          }
        });
    }
  }

  onDelete() {
    this.isLoading = true;
    this.staffService
      .deleteRole(this.id.value)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: value => {
          console.log(value);
          this.router.navigateByUrl(`/staff/roles`);
        },
        error: ({ error }) => {
          this.message.error(error.message || error);
        },
      });
  }

  onAssignPerrmission() {
    this.selectedRole = this.pendingValue;
    this.isVisibleAddPermission = true;
  }

  onCancelAssignPerrmission() {
    this.isVisibleAddPermission = false;
  }

  onAssignPerrmissionSuccessfully() {
    this.isVisibleAddPermission = true;
    //this.onSubmit();
  }

  onCancelEditAccount() {
    this.isVisibleAddPermission = true;
  }
}
