import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModuleService, PermissionService } from '@bo/core/services/data';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ToastService } from '@bo/shared/services/toast.service';

interface Module {
  id: string;
  code: string;
  name: string;
}

@Component({
  selector: 'be-create-role',
  templateUrl: './create-role.component.html',
  styleUrls: ['./create-role.component.scss']
})
export class CreateRoleComponent implements OnInit, OnDestroy {
  @Input() data: {
    id?: string;
    name?: string;
    description?: string;
  };
  @Input() mode: 'create' | 'edit' = 'create';
  @Output() onSuccess = new EventEmitter<void>();

  roleForm: FormGroup;
  modules: Module[] = [];
  permissionsByModule: { [key: string]: { id: string; code: string; name: string; description: string }[] } = {};
  isLoading = false;
  private subscriptions: Subscription[] = [];

  @ViewChild('submitSection', { static: true }) submitSection!: ElementRef;

  constructor(
    private fb: FormBuilder,
    private moduleService: ModuleService,
    private permissionService: PermissionService,
    private router: Router,
    private modal: NzModalService,
    private toast: ToastService,
  ) {
    this.roleForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      permissions: this.fb.group({}),
      globalSelectAll: [false]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'edit' && this.data) {
      // Initialize form with existing data
      this.roleForm.patchValue({
        name: this.data.name,
        description: this.data.description
      });
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  onSubmit(): void {
    if (this.roleForm.valid) {
      this.isLoading = true;
      const formValue = this.roleForm.value;
      const payload = {
        name: formValue.name,
        description: formValue.description,
        // permissions: [] as { module_id: string; permission_ids: string[] }[]
      };

      const apiCall = this.mode === 'create'
        ? this.moduleService.createRole(payload)
        : this.moduleService.updateRole(this.data.id!, payload);

      const subscription = apiCall.subscribe(
        (response: any) => {
          if (response.error) {
            this.isLoading = false;
            let errorMessage = response.msg || `${this.mode === 'create' ? 'Tạo' : 'Cập nhật'} vai trò thất bại. Vui lòng thử lại.`;
            this.toast.error(errorMessage || 'Đã có lỗi xảy ra, vui lòng liên hệ quản trị viên để được hỗ trợ.');
            return;
          }

          this.isLoading = false;
          this.toast.success(response.msg || `${this.mode === 'create' ? 'Tạo' : 'Cập nhật'} vai trò thành công!`);
          if (this.mode === 'create') {
            this.roleForm.reset();
          }
          this.onSuccess.emit();
        },
        (err) => {
          this.isLoading = false;
          this.toast.error(`${this.mode === 'create' ? 'Tạo' : 'Cập nhật'} vai trò thất bại. Vui lòng thử lại.`);
        }
      );

      this.subscriptions.push(subscription);
    } else {
      console.log('Form is invalid');
      this.roleForm.markAllAsTouched();
      this.toast.error('Vui lòng điền đầy đủ các trường bắt buộc.',);
    }
  }
}