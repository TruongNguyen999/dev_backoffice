import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '@bo/core/services/data';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import { binaryValueToBoolOrNull } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { finalize } from 'rxjs/operators';
import { ChangePasswordModalComponent } from '../change-password/change-password-modal.component';

@Component({
  selector: 'be-account_information-profile',
  templateUrl: './account_information.component.html',
  styleUrls: ['./account_information.component.scss'],
})
export class AccountInformationComponent implements OnInit, OnDestroy {
  constructor(
    private msg: NzMessageService,
    private staffService: StaffService,
    private userService: UserService,
    private fb: FormBuilder,
    private header: HeaderService,
    private modalService: NzModalService,
    private transloco: TranslocoService,
  ) {}

  rfUserProfile: FormGroup;
  rfChangePassword: FormGroup;
  loading = false;
  currentUser: any;
  employeeData: any;

  userLogin = {
    id: '',
    username: '',
    role: '',
    status: '',
    staffCode: '',
    firstName: '',
    middleName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    address: '',
    birthday: '',
    position: '',
    postalCode: '',
    city: '',
    state: '',
    isStillWorking: true,
  };

  ngOnInit() {
    this.header.title = 'user_profile_page_title';
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.createFormControl();
    this.loadUserData();
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onSubmit() {
    this.loading = true;
    const valid = this.rfUserProfile.valid;
    this.rfUserProfile.markAllAsTouched();
    if (valid) {
      const value = this.rfUserProfile.value;
      const staff = {
        first_name: value.firstName,
        mid_name: value.middleName,
        last_name: value.lastName,
        pos_pin: value.staffCode,
        address: value.address,
        email: value.email,
        position: value.position,
        date_of_birth: value.birthday ? +value.birthday : null,
        phone_number: value.phoneNumber,
        postal_code: value.postalCode,
        state_province: value.state,
        city: value.city,
        active: value.isStillWorking ? 1 : 0,
      };
      this.staffService
        .editStaff({ id: this.employeeData.id, ...staff })
        .pipe(finalize(() => (this.loading = false)))
        .subscribe(
          res => {
            if (res && res.data) {
              this.msg.success(this.transloco.translate('update_success'));
              const updatedUser = {
                ...this.currentUser,
                ...staff,
                email: value.email,
                phone: value.phoneNumber,
              };
              localStorage.setItem('currentUser', JSON.stringify(updatedUser));
              this.currentUser = updatedUser;
              this.userLogin = { ...this.userLogin, ...value };
            } else if (res && res.msg) {
              this.msg.warning(this.transloco.translate(res.msg));
            }
          },
          error => {
            this.msg.error(this.transloco.translate('update_failed'));
          },
        );
    } else {
      this.loading = false;
    }
  }

  loadUserData() {
    this.loading = true;
    this.userService
      .me()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: response => {
          const userData = response.data.user;
          const employeeData = response.data.employee;
          this.employeeData = employeeData;
          this.currentUser = userData;
          localStorage.setItem('currentUser', JSON.stringify(userData));
          const mappedUserData = {
            id: userData.id || userData.uid || '',
            username: userData.email || '',
            role:
              userData.role_names && userData.role_names.length > 0
                ? userData.role_names[0]
                : '',
            status:
              userData.is_admin || userData.is_super_admin
                ? 'Còn hoạt động'
                : 'Ngưng hoạt động',
            staffCode: employeeData.pos_pin || '',
            firstName: employeeData.first_name || '',
            middleName: employeeData.mid_name || '',
            lastName: employeeData.last_name || '',
            phoneNumber: employeeData.phone_number || '',
            email: employeeData.email || '',
            address: employeeData.address || '',
            birthday: employeeData.date_of_birth || '',
            position: employeeData.position || '',
            postalCode: employeeData.postal_code || '',
            city: employeeData.city || '',
            state: employeeData.state_province || '',
            isStillWorking: binaryValueToBoolOrNull(employeeData.active),
          };
          console.log('Patching form with:', mappedUserData);
          this.rfUserProfile.patchValue(mappedUserData);
          this.userLogin = mappedUserData;
          if (userData.auth_id) {
            this.rfUserProfile.get('email').disable();
          }
        },
        error: error => {
          console.error('Error fetching user data:', error);
          this.msg.error('Failed to load user data from server.');
        },
      });
  }

  resetForm() {
    this.rfUserProfile.reset({
      id: this.userLogin.id,
      username: this.userLogin.username,
      role: this.userLogin.role,
      status: this.userLogin.status,
      staffCode: this.userLogin.staffCode,
      firstName: this.userLogin.firstName,
      middleName: this.userLogin.middleName,
      lastName: this.userLogin.lastName,
      phoneNumber: this.userLogin.phoneNumber,
      email: this.userLogin.email,
      address: this.userLogin.address,
      birthday: this.userLogin.birthday,
      position: this.userLogin.position,
      postalCode: this.userLogin.postalCode,
      city: this.userLogin.city,
      state: this.userLogin.state,
      isStillWorking: this.userLogin.isStillWorking,
    });
  }

  createFormControl() {
    console.log('Creating form controls');
    this.rfUserProfile = this.fb.group({
      id: [''],
      username: [{ value: '', disabled: true }],
      role: [{ value: '', disabled: true }],
      status: [{ value: '', disabled: true }],
      staffCode: ['', Validators.required],
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: [''],
      phoneNumber: [''],
      email: [''],
      address: [''],
      birthday: [''],
      position: [''],
      postalCode: [''],
      city: [''],
      state: [''],
      isStillWorking: [true],
    });
    this.rfChangePassword = this.fb.group(
      {
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validator: this.passwordMatchValidator },
    );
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

  changePassword() {
    const userId =
      this.currentUser && this.currentUser.uid
        ? this.currentUser.uid
        : this.userLogin.id || '';
    if (!userId) {
      this.msg.error('User ID not found. Please log in again.');
      return;
    }
    this.modalService.create({
      nzTitle: 'Đổi mật khẩu',
      nzContent: ChangePasswordModalComponent,
      nzComponentParams: {
        userId: userId,
      },
      nzFooter: [
        {
          label: 'Hủy',
          onClick: instance => instance.closeModal(),
        },
        {
          label: 'Cập nhật',
          type: 'primary',
          onClick: instance => instance.onSubmit(),
        },
      ],
      nzOnCancel: () => {
        // Optionally reset the form if needed
      },
    });
  }
}
