import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StaffService } from '@bo/core/services/data/staff.service';
import { IRowData } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-base-roles-assign-permission',
  templateUrl: './base-roles-assign-permission.component.html',
  styleUrls: ['./base-roles-assign-permission.component.scss'],
})
export class BaseRolesAssignPermissionComponent implements OnInit {

  @Input() isVisible = false;
  @Input() selectedRole;
  @Output() onCancel = new EventEmitter();
  @Output() onAssignPerrmissionSuccessfully = new EventEmitter();

  assignPermissionForm: FormGroup;
  isSubmitting = false;
  isLoading = false;

  module_id: string;
  permissions: any[] = [];
  role_permissions: IRowData[] = [];

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.assignPermissionForm = this.fb.group({
      module_id: [null, [Validators.required]],
      permissions: [null, [Validators.required]],
    });

  }

  onAfterOpen() {
    if (this.selectedRole) {
      this.getData();
    } else {
      this.assignPermissionForm.patchValue({ name: this.selectedRole.name });
    }
  }

  getData() {
    this.isLoading = true;
    forkJoin([
      this.staffService.getRolePermissions(this.selectedRole.id, {}),
    ]).pipe(
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe((res: any) => {
      const res_role_permissions = res[0];
      if (res_role_permissions && res_role_permissions.data && res_role_permissions.data.Permissions) {
        this.role_permissions = res_role_permissions.data.Permissions;
      } else {
        this.message.success(this.transloco.translate('Không lấy được danh sách Modules'));
      }
    }, err => {
      this.message.success(this.transloco.translate(err));
    });
  }

  handleCancel() {
    this.assignPermissionForm.reset();
    this.onCancel.emit();
  }

  onSubmit() {
    const valid = this.assignPermissionForm.valid;
    const value = this.assignPermissionForm.value;
    if (valid) {
      this.isSubmitting = true;
      const data = {
        role_id: this.selectedRole.id,
        permissions: [
          {
            module_id: value.module_id,
            permission_ids: value.permissions
          }
        ]
      };
      this.staffService.assignPermissionsToRole({data})
        .pipe(
          finalize(() => this.isSubmitting = false),
        )
        .subscribe(() => {
          this.message.success(this.transloco.translate('staff.roles.assign_permission_successfully'));
          this.onAssignPerrmissionSuccessfully.emit();
        }, (e) => {
          this.message.error(e.error.message);
        });
    }
  }
}
