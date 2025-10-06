import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PermissionService } from '@bo/core/services/data';
import { Subscription } from 'rxjs';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';

@Component({
    selector: 'be-create-permission',
    templateUrl: './create-permission.component.html',
    styleUrls: ['./create-permission.component.scss']
})
export class CreatePermissionComponent implements OnInit, OnDestroy {
    permissionForm: FormGroup;
    isLoading = false;
    private subscriptions: Subscription[] = [];

    @Input() isEdit: boolean = false;
    @Input() permissionData: any;

    constructor(
        private fb: FormBuilder,
        private permissionService: PermissionService,
        private modal: NzModalService,
        private modalRef: NzModalRef
    ) {
        this.permissionForm = this.fb.group({
            name: ['', [Validators.required]],
            description: ['', [Validators.required]],
            controller_name: [''],
            action_name: [''],
            method: ['GET'],
            endpoint: ['']
        });
    }

    ngOnInit(): void {
        if (this.isEdit && this.permissionData) {
            this.permissionForm.patchValue({
                name: this.permissionData.name,
                description: this.permissionData.description,
                controller_name: this.permissionData.controller_name,
                action_name: this.permissionData.action_name,
                method: this.permissionData.method || 'GET',
                endpoint: this.permissionData.endpoint
            });
        }
    }


    onSubmit() {
        if (this.permissionForm.valid) {
            this.isLoading = true;
            const permissionData = this.permissionForm.value;

            const apiCall = this.isEdit
                ? this.permissionService.updatePermission(this.permissionData.id, permissionData)
                : this.permissionService.CreatePermission(permissionData);

            const sub = apiCall.subscribe({
                next: (response) => {
                    this.modal.success({
                        nzTitle: this.isEdit ? 'Cập nhật thành công' : 'Tạo mới thành công',
                        nzContent: this.isEdit
                            ? 'Quyền đã được cập nhật thành công'
                            : 'Quyền mới đã được tạo thành công'
                    });
                    this.modalRef.close('success');
                },
                error: (error) => {
                    this.modal.error({
                        nzTitle: 'Lỗi',
                        nzContent: error.message || 'Đã xảy ra lỗi khi xử lý yêu cầu'
                    });
                    this.isLoading = false;
                },
                complete: () => {
                    this.isLoading = false;
                }
            });
            this.subscriptions.push(sub);
        } else {
            Object.values(this.permissionForm.controls).forEach(control => {
                if (control.invalid) {
                    control.markAsTouched();
                }
            });
        }
    }

    onCancel() {
        this.modalRef.close();
    }

    ngOnDestroy() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
    }
}
