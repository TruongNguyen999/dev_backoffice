import { Component, OnInit, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { UserService } from '@bo/core/services/data/user.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-change-password-modal',
  templateUrl: './change-password-modal.component.html',
})
export class ChangePasswordModalComponent implements OnInit {
  @Input() userId: string;
  rfChangePassword: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private modalRef: NzModalRef,
    private userService: UserService,
    private msg: NzMessageService
  ) {}

  ngOnInit() {
    this.rfChangePassword = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validator: this.passwordMatchValidator });
  }

  passwordMatchValidator(formGroup: FormGroup) {
    const newPasswordControl = formGroup.get('newPassword');
    const confirmPasswordControl = formGroup.get('confirmPassword');
    if (newPasswordControl && confirmPasswordControl) {
      const newPassword = newPasswordControl.value;
      const confirmPassword = confirmPasswordControl.value;
      if (newPassword && confirmPassword && newPassword !== confirmPassword) {
        confirmPasswordControl.setErrors({ mismatch: true });
      } else {
        confirmPasswordControl.setErrors(null);
      }
    }
    return null;
  }

  onSubmit() {
    if (this.rfChangePassword.valid && this.userId) {
      this.loading = true;
      console.log('Form Value:', this.rfChangePassword.value); // Debug the form value
      const { currentPassword, newPassword, confirmPassword } = this.rfChangePassword.value;
      const dto = {
        oldPassword: currentPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword,
      };
      this.userService.changePassword(this.userId, dto)
        .pipe(
          finalize(() => {
            this.loading = false;
          })
        ).subscribe(
          (response: any) => {
            if (response.error === 0) {
              this.msg.success(response.msg || 'Đổi mật khẩu thành công');
              this.modalRef.close(true);
            } else {
              this.msg.error(response.msg || 'Đổi mật khẩu thất bại');
            }
          },
          error => {
            const errorMessage = error && error.error && error.error.message ? error.error.message : 'Lỗi không xác định';
            this.msg.error('Thay đổi mật khẩu thất bại: ' + errorMessage);
          }
        );
    } else if (!this.userId) {
      this.msg.error('User ID not found');
    } else {
      this.msg.error('Vui lòng điền đầy đủ thông tin và kiểm tra lại mật khẩu');
      this.rfChangePassword.markAllAsTouched();
    }
  }

  closeModal() {
    this.modalRef.close();
  }
}