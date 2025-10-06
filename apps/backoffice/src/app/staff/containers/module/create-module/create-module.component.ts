import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModuleService, PermissionService } from '@bo/core/services/data';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';

interface Module {
  id: string;
  code: string;
  name: string;
}

interface Permission {
  id: string;
  name: string;
  description?: string;
}

interface ModuleApiResponse {
  data: { Modules?: { id: string; code: string; name: string }[] };
}

interface PermissionApiResponse {
  data: { Permissions?: { id: string; name: string; description?: string }[] };
}

interface RoleApiResponse {
  error?: number;
  msg?: string;
  data?: {
    id: string;
    name: string;
    description?: string;
  };
}

@Component({
  selector: 'be-create-module',
  templateUrl: './create-module.component.html',
  styleUrls: ['./create-module.component.scss']
})
export class CreateModuleComponent implements OnInit, OnDestroy {
  roleForm: FormGroup;
  modules: Module[] = [];
  permissionsByModule: { [key: string]: { id: string; code: string; name: string; description: string }[] } = {};
  isLoading = false;
  private subscriptions: Subscription[] = [];

  @Input() isEdit: boolean = false;
  @Input() moduleData: any;

  constructor(
    private fb: FormBuilder,
    private moduleService: ModuleService,
    private permissionService: PermissionService,
    private router: Router,
    private modal: NzModalService,
    private modalRef: NzModalRef
  ) {
    this.roleForm = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      platform: [''],
      description: [''],
      permissions: this.fb.group({})
    });
  }

  ngOnInit(): void {
    if (this.isEdit && this.moduleData) {
      // Populate form with existing data
      this.roleForm.patchValue({
        id: this.moduleData.id,
        code: this.moduleData.code,
        name: this.moduleData.name,
        platform: this.moduleData.platform || 'app',
        description: this.moduleData.description
      });

      // Disable code field in edit mode
      // this.roleForm.get('code').disable();
    }

    this.getModulesAndPermissions();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  getModulesAndPermissions(): void {
    this.isLoading = true;

    const moduleSub = this.moduleService.getModules({}).subscribe({
      next: (res: ModuleApiResponse) => {
        const data = res && res.data && res.data.Modules ? res.data.Modules : [];

        this.modules = Array.isArray(data)
          ? data
            .filter(m => m && m.id && m.code && typeof m.code === 'string' && m.name && typeof m.name === 'string')
            .map(m => ({
              id: m.id,
              code: m.code.trim().replace(/[^a-zA-Z0-9_]/g, ''),
              name: m.name.trim()
            }))
          : [];
        console.log('modules', this.modules);

        const permSub = this.permissionService.getPermissions({}).subscribe({
          next: (permRes: PermissionApiResponse) => {
            const permissions = permRes && permRes.data && permRes.data.Permissions ? permRes.data.Permissions : [];
            const permissionsGroup: { [key: string]: FormGroup } = {};

            console.log('permissions', permissions);

            this.permissionsByModule = this.modules.reduce((acc, module) => {
              const modulePermissions = permissions
                .filter(p => p && p.id && p.name && typeof p.name === 'string')
                .map(p => ({
                  id: p.id,
                  code: p.name.trim(),
                  name: p.description || p.name,
                  description: p.description || p.name
                }));

              acc[module.code] = modulePermissions;

              const permissionControls = modulePermissions.reduce((controls, perm) => {
                controls[perm.code] = [false];
                return controls;
              }, {} as { [key: string]: any });

              permissionControls['selectAll'] = [false];

              const moduleFormGroup = this.fb.group(permissionControls);

              const selectAllSub = moduleFormGroup.get('selectAll')!.valueChanges.subscribe((selectAllValue: boolean) => {
                Object.keys(moduleFormGroup.controls)
                  .filter(key => key !== 'selectAll')
                  .forEach(key => {
                    moduleFormGroup.get(key)!.setValue(selectAllValue, { emitEvent: false });
                  });
              });

              const valueChangesSub = moduleFormGroup.valueChanges.subscribe(values => {
                const permissionKeys = Object.keys(values).filter(key => key !== 'selectAll');
                const allSelected = permissionKeys.every(key => values[key] === true);
                const someSelected = permissionKeys.some(key => values[key] === true);
                const selectAllControl = moduleFormGroup.get('selectAll');
                if (allSelected) {
                  selectAllControl!.setValue(true, { emitEvent: false });
                } else if (someSelected) {
                  selectAllControl!.setValue(null, { emitEvent: false });
                } else {
                  selectAllControl!.setValue(false, { emitEvent: false });
                }
              });

              this.subscriptions.push(selectAllSub, valueChangesSub);
              permissionsGroup[module.code] = moduleFormGroup;
              return acc;
            }, {} as { [key: string]: { id: string; code: string; name: string; description: string }[] });

            this.roleForm.setControl('permissions', this.fb.group(permissionsGroup));
            this.isLoading = false;
          },
          error: (err) => {
            console.error('Error fetching permissions:', err);
            this.isLoading = false;
            this.modules = [];
            this.permissionsByModule = {};
            this.roleForm.setControl('permissions', this.fb.group({}));
            this.modal.error({
              nzTitle: 'Lỗi',
              nzContent: 'Không tải được quyền. Vui lòng thử lại.',
              nzOkText: 'OK',
              nzOnOk: () => this.router.navigateByUrl('/hrm/roles')
            });
          }
        });

        this.subscriptions.push(permSub);
      },
      error: (err) => {
        console.error('Error fetching modules:', err);
        this.isLoading = false;
        this.modules = [];
        this.permissionsByModule = {};
        this.roleForm.setControl('permissions', this.fb.group({}));
        this.modal.error({
          nzTitle: 'Lỗi',
          nzContent: 'Không tải được module. Vui lòng thử lại.',
          nzOkText: 'OK',
          nzOnOk: () => this.router.navigateByUrl('/hrm/roles')
        });
      }
    });

    this.subscriptions.push(moduleSub);
  }

  onSubmit(): void {
    if (this.roleForm.valid) {
      this.isLoading = true;
      const formValue = this.roleForm.value;
      const payload = {
        name: formValue.name,
        code: formValue.code,
        platform: formValue.platform,
      };

      // Choose between create and update based on isEdit
      const request = this.isEdit ?
        this.moduleService.updateModule(this.moduleData.id, payload) :
        this.moduleService.CreateModule(payload);

      const sub = request.subscribe({
        next: (response: any) => {
          if (response.error) {
            console.error(this.isEdit ? 'Module update failed:' : 'Module creation failed:', response.msg);
            this.isLoading = false;
            let errorMessage = this.isEdit ?
              'Cập nhật module thất bại. Vui lòng thử lại.' :
              'Tạo module thất bại. Vui lòng thử lại.';
            this.modal.error({
              nzTitle: 'Lỗi',
              nzContent: errorMessage,
              nzOkText: 'OK'
            });
            return;
          }

          console.log(this.isEdit ? 'Module updated successfully:' : 'Module created successfully:', response);
          this.isLoading = false;
          this.modal.success({
            nzTitle: 'Thành công',
            nzContent: this.isEdit ? 'Cập nhật module thành công!' : 'Tạo module thành công!',
            nzOkText: 'OK',
            nzOnOk: () => {
              this.roleForm.reset();
              this.modalRef.close('success');
            }
          });
        },
        error: (err) => {
          console.error(this.isEdit ? 'Error updating module:' : 'Error creating module:', err);
          this.isLoading = false;
          this.modal.error({
            nzTitle: 'Lỗi',
            nzContent: this.isEdit ?
              'Cập nhật module thất bại. Vui lòng thử lại.' :
              'Tạo module thất bại. Vui lòng thử lại.',
            nzOkText: 'OK'
          });
        }
      });

      this.subscriptions.push(sub);
    }
  }
}