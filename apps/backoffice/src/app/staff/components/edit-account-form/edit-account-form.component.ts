import { Component, EventEmitter, Input, Output, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StaffService } from '@bo/core/services/data/staff.service';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

interface Staff {
  account_id: string;
  account_email: string;
  role_names?: string[];
}

interface Role {
  id: string;
  name: string;
}

interface IApiResponse<T> {
  error: number;
  data: T;
}

@Component({
  selector: 'be-edit-account-form',
  templateUrl: './edit-account-form.component.html',
  styleUrls: ['./edit-account-form.component.scss'],
})
export class EditAccountFormComponent {
  @Input() isVisible = false;
  @Input() selectedStaff!: Staff;
  @Output() onCancel = new EventEmitter();

  isLoading = false;
  accountInfo: any = null;
  availableRoles: Role[] = [];
  accountForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private cdr: ChangeDetectorRef
  ) {
    this.accountForm = this.fb.group({
      fullName: [{ value: '', disabled: true }],
      email: [{ value: '', disabled: true }],
      roleIds: [[], Validators.required],
    });
  }

  ngOnInit(): void { }

  ngOnChanges(): void {
    this.cdr.detectChanges();
  }

  onAfterOpen() {
    // console.log('------------------------selectedStaff:', this.selectedStaff);

    this.isLoading = true;
    this.accountInfo = null;
    this.accountForm.reset();

    // Fetch available roles
    this.staffService
      .getRoles({})
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        })
      )
      .subscribe(
        (response: IApiResponse<{ roles: Role[]; meta: any }>) => {
          this.availableRoles = response.data.roles || [];
        },
        () => {
          this.message.error(this.transloco.translate('fetch_roles_failed'));
        }
      );
    // Fetch account details
    this.staffService
      .getAccountDetail({ id: this.selectedStaff.account_id })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe(
        (info) => {
          this.accountInfo = info;
          this.accountForm.patchValue({
            fullName: getEmployeeFullName(this.selectedStaff),
            email: this.accountInfo.data.email || this.selectedStaff.account_email,
            roleIds: this.accountInfo.data.role_ids || [],
          });
        },
        () => {
          // console.error('------------------------Error fetching account details:', err);
          this.message.error(this.transloco.translate('fetch_account_failed'));
        }
      );
  }

  handleCancel() {
    this.onCancel.emit();
  }

  onChangeAccountStatus(active: boolean) {
    this.isLoading = true;
    this.staffService
      .updateAccountStatus({ id: this.accountInfo.data.id, disable: !active })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe(
        (info) => {
          this.accountInfo = info;
          this.message.success(this.transloco.translate('update_success'));
        },
        () => {
          this.message.error(this.transloco.translate('update_failed'));
        }
      );
  }

  onResetPassword() {
    this.isLoading = true;
    // Uncomment when ready
    /*
    this.staffService
      .sendPasswordResetEmail({ email: this.accountInfo.data.email })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe(
        () => {
          this.message.success(this.transloco.translate('staff.sent_password_reset'));
        },
        () => {
          this.message.error(this.transloco.translate('staff.failed_sent_password_reset'));
        }
      );
    */
  }

  onUpdateInfo() {
    if (this.accountForm.get('roleIds').invalid) {
      this.accountForm.get('roleIds').markAsTouched();
      return;
    }
    this.isLoading = true;
    const payload = {
      assignments: [
        {
          user_id: this.accountInfo.data.id,
          role_ids: this.accountForm.value.roleIds,
        },
      ],
    };
    this.staffService
      .assignRolesToUsersv2(payload)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe(
        (response: { error: number; msg: string; data: any }) => {
          if (response.error === 0) {
            // Update accountInfo to reflect new roles
            this.accountInfo.data.role_ids = this.accountForm.value.roleIds;
            this.accountInfo.data.role_names = this.availableRoles
              .filter((role) => this.accountForm.value.roleIds.includes(role.id))
              .map((role) => role.name);
            this.message.success(this.transloco.translate('update_success'));
            this.handleCancel();
          } else {
            this.message.error(this.transloco.translate('update_failed') + ': ' + response.msg);
          }
        },
        () => {
          this.message.error(this.transloco.translate('update_failed'));
        }
      );
  }

  getFullName(staff: Staff): string {
    return getEmployeeFullName(staff);
  }

  getRoleNames(): string {
    if (!this.accountInfo || !this.accountInfo.data) {
      return '';
    }
    if (Array.isArray(this.accountInfo.data.role_names)) {
      return this.accountInfo.data.role_names.join(', ');
    }
    return '';
  }
}