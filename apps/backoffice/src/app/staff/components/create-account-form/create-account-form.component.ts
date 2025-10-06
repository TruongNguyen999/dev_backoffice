import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StaffService } from '@bo/core/services/data/staff.service';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';
import { binaryValueToBoolOrNull, bitmapToArray } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-create-account-form',
  templateUrl: './create-account-form.component.html',
  styleUrls: ['./create-account-form.component.scss'],
})
export class CreateAccountFormComponent implements OnInit {

  @Input() isVisible = false;
  @Input() selectedStaff;
  @Output() onCancel = new EventEmitter();
  @Output() onCreateAccount = new EventEmitter();

  createAccountForm: FormGroup;
  isSubmitting = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  comparePassword(c: AbstractControl) {
    const v = c.value;
    return (v.password === v.confirmPassword) ? null : {
      passwordnotmatch: true,
    };
  }

  ngOnInit() {
    this.createAccountForm = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required, Validators.minLength(6)]],
      confirmPassword: [null, [Validators.required, Validators.minLength(6)]],
      roles: [null, [Validators.required]],
    }, {
      validator: this.comparePassword,
    });

  }

  onAfterOpen() {
    if (!this.selectedStaff) {
      this.getStaffDetail();
    } else {
      this.createAccountForm.patchValue({ fullname: getEmployeeFullName(this.selectedStaff), email: this.selectedStaff.email });
    }
  }

  getStaffDetail() {
    this.isLoading = true;
    this.staffService.getStaffDetail(this.selectedStaff.id)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe(
        (res: any) => {
          if (res && res.data && res.data.Employee && res.data.Employee.email) {
            this.selectedStaff = res.data.Employee;
            this.createAccountForm.patchValue({ fullname: getEmployeeFullName(this.selectedStaff), email: this.selectedStaff.email });
          } else {
            console.error('Không tìm thấy email trong phản hồi:', res && res.msg);
          }
        },
      );
  }

  handleCancel() {
    this.createAccountForm.reset();
    this.onCancel.emit();
  }

  onSubmit() {
    const valid = this.createAccountForm.valid;
    const value = this.createAccountForm.value;
    if (valid) {
      this.isSubmitting = true;
      this.staffService.createStaffAccount({
        id: this.selectedStaff.id,
        email: value.email,
        phone: this.selectedStaff.phone_number,
        password: value.password,
        role_ids: value.roles,
        employee_id: this.selectedStaff.id,
        is_verified: true,
      })
        .pipe(
          finalize(() => this.isSubmitting = false),
        )
        .subscribe((res) => {
          if (res["error"] == 0) {
            this.message.success(res["msg"] || this.transloco.translate('staff.create_account_successfully'));
            this.onCreateAccount.emit(value.email);
          } else {
            this.message.error(res["msg"] || 'staff.create_account_failed');
          }
        }, (e) => {
          this.message.error(e.error.message);
        });
    }
  }

  getFullName(staff: any): string {
    return getEmployeeFullName(staff);
  }
}
