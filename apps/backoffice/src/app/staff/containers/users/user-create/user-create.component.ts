import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl, AbstractControl, ValidationErrors, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Employee } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { UserService } from '@bo/core/services/data/user.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { finalize, takeUntil } from 'rxjs/operators';
import { StaffService } from '@bo/core/services/data/staff.service';
import { Subject } from 'rxjs';

type UserRole = 'cashier' | 'manager';

interface User {
  id?: string;
  role_ids?: UserRole[];
  email: string;
  password?: string;
  confirmPassword?: string;
  employee_id?: string;
  is_verified?: boolean;
  fixed_roles?: string[]; // Thêm trường mới cho payload
  branches?: { site_ids: string[]; role: string }[]; // Thêm thuộc tính branches
}

@Component({
  selector: 'be-user-create',
  templateUrl: './user-create.component.html',
  styleUrls: ['./user-create.component.scss'],
})
export class UserCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<User>;
  formGroup: FormGroup;
  employeeList: { id: string; name: string }[] = [];
  branchList: { id: string; name: string }[] = [];

  // Form control getters
  get site_id(): FormControl { return this.formGroup.get('site_id') as FormControl; }
  get email(): FormControl { return this.formGroup.get('email') as FormControl; }
  get password(): FormControl { return this.formGroup.get('password') as FormControl; }
  get confirmPassword(): FormControl { return this.formGroup.get('confirmPassword') as FormControl; }
  get roles(): FormControl {
    console.log('Roles control accessed:', this.formGroup.get('roles'));
    return this.formGroup.get('roles') as FormControl;
  }
  get employee_id(): FormControl { return this.formGroup.get('employee_id') as FormControl; }
  get branches(): FormArray {
    return this.formGroup.get('branches') as FormArray;
  }
  destroyed$ = new Subject<void>();
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private cdr: ChangeDetectorRef,
    private employeeService: EmployeeService,
    private siteService: SiteService,
    private staffService: StaffService
  ) {
    this.formGroup = this.fb.group(
      {
        id: [null],
        roles: [[], [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.minLength(6)]],
        confirmPassword: [''],
        employee_id: ['', [Validators.required]],
        branches: this.fb.array([]), // Update branches to support multiple site_ids
      },
      { validators: this.passwordMatchValidator }
    );
  }

  loadBranches(): void {
    const request = { search_text: '', type: '', channels: [] };
    this.isLoading = true;
    this.siteService.getAllSite(request)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          const sites: any[] = res.data && res.data.Sites ? res.data.Sites : [];
          this.branchList = sites.map((site) => ({
            id: site.id,
            name: site.name,
          }));
          if (this.branchList.length > 0 && !this.site_id.value) {
            this.formGroup.patchValue({ site_id: this.branchList[0].id });
          } else if (!this.branchList.length) {
            this.formGroup.patchValue({ site_id: null });
            this.message.warning(this.transloco.translate('site.no_branches_available'));
          }
        },
        error: (err) => {
          console.error('Branch Load Error:', err);
          const errorMessage = err.error && err.error.message ? err.error.message : this.transloco.translate('errors.branch_load_failed');
          this.message.error(errorMessage);
          this.formGroup.patchValue({ site_id: null });
        },
      });
  }

  // Password match validator
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password').value;
    const confirmPassword = control.get('confirmPassword').value;
    if (!password && !confirmPassword) return null; // Skip validation if both are empty (edit mode)
    return password && confirmPassword && password !== confirmPassword
      ? { passwordnotmatch: true }
      : null;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.getUserDetail(id);
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });
    this.loadEmployees();
    this.loadBranches();
    this.getRoles();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('pendingValue' in changes && this.pendingValue) {
      this.patchPendingValue();
    }
  }

  // Lưu trữ tạm thời kết quả của getAvailableBranches
  private availableBranchesCache: { [key: number]: { id: string; name: string }[] } = {};

  getAvailableBranches(index: number): { id: string; name: string }[] {
    // Kiểm tra nếu đã có kết quả trong cache
    if (this.availableBranchesCache[index]) {
      return this.availableBranchesCache[index];
    }

    // Kiểm tra nếu branchList chưa được tải hoặc rỗng
    if (!this.branchList || this.branchList.length === 0) {
      return [];
    }

    // Lấy danh sách tất cả các site_ids đã được chọn, ngoại trừ item hiện tại
    const selectedSiteIds = this.branches.controls
      .filter((_, i) => i !== index) // Loại bỏ item hiện tại
      .map(branch => {
        const siteIdsControl = branch.get('site_ids');
        return siteIdsControl ? siteIdsControl.value : []; // Lấy giá trị site_ids nếu tồn tại
      })
      .reduce((acc, val) => acc.concat(val), []); // Gộp tất cả site_ids thành một mảng duy nhất

    // Lọc danh sách chi nhánh để loại bỏ các site_ids đã được chọn
    const availableBranches = this.branchList.filter(branch => !selectedSiteIds.includes(branch.id));

    // Lưu kết quả vào cache
    this.availableBranchesCache[index] = availableBranches;

    // console.log(`Available branches for index ${index}:`, availableBranches); // Debug log
    return availableBranches;
  }

  addBranch(): void {
    const branchGroup = this.fb.group({
      site_ids: [[], [Validators.required]], // Đảm bảo site_ids được thêm vào FormGroup
      role: [[], [Validators.required]],
    });
    this.branches.push(branchGroup); // Thêm FormGroup vào FormArray

    // Xóa cache khi thêm mới một branch
    this.availableBranchesCache = {};
  }

  removeBranch(index: number): void {
    this.branches.removeAt(index);

    // Xóa cache khi xóa một branch
    this.availableBranchesCache = {};
    this.cdr.detectChanges(); // Đảm bảo giao diện được cập nhật
  }

  patchPendingValue(): void {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id || null,
        roles: this.pendingValue.fixed_roles || [],
        email: this.pendingValue.email || '',
        password: this.pendingValue.password || '',
        confirmPassword: this.pendingValue.confirmPassword || '',
        employee_id: this.pendingValue.employee_id || '',
        branches: this.pendingValue.branches || [],
      });
      if (this.pendingValue && this.pendingValue.branches) {
        const branchControls = this.pendingValue.branches.map(branch =>
          this.fb.group({
            site_ids: [branch.site_ids || [], [Validators.required]], // Update to site_ids
            role: [branch.role || [], [Validators.required]],
          })
        );
        this.formGroup.setControl('branches', this.fb.array(branchControls));
      }
      // Nếu muốn hiển thị role cũ, có thể patch vào một biến riêng, không patch vào form
      // this.oldRoleIds = this.pendingValue.role_ids || [];
      // Adjust validators for edit mode
      if (this.pendingValue.id) {
        this.formGroup.get('password').clearValidators();
        this.formGroup.get('confirmPassword').clearValidators();
      } else {
        this.formGroup.get('password').setValidators([Validators.required, Validators.minLength(6)]);
        this.formGroup.get('confirmPassword').setValidators([Validators.required]);
      }
      this.formGroup.get('password').updateValueAndValidity();
      this.formGroup.get('confirmPassword').updateValueAndValidity();
      this.cdr.detectChanges();
    }
  }

  getUserDetail(id: string): void {
    this.isLoading = true;
    this.formGroup.disable();
    this.userService.getUserDetailsV1(id)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.formGroup.enable();
      }))
      .subscribe({
        next: (res: any) => {
          if (res && res.data) {
            const user = res.data;
            const userRoles = this.convertToRoleInput(user.roles || []);

            this.formGroup.patchValue({
              id: user.id || null,
              roles: user.fixed_roles || [],
              email: user.email || '',
              employee_id: user.employee_id || user.employeeId || '',
              password: '',
              confirmPassword: '',
            });

            // Generate rows for branches (role by site)
            const branchControls = userRoles.map(role =>
              this.fb.group({
                site_ids: [role.site_ids || [], [Validators.required]],
                role: [role.role || '', [Validators.required]],
              })
            );
            this.formGroup.setControl('branches', this.fb.array(branchControls));

            // Clear password validators for edit mode
            this.formGroup.get('password').clearValidators();
            this.formGroup.get('confirmPassword').clearValidators();
            this.formGroup.get('password').updateValueAndValidity();
            this.formGroup.get('confirmPassword').updateValueAndValidity();

            // Load employees with the current user's employee included
            this.loadEmployees(user.employee_id);
            this.cdr.detectChanges();
          } else {
            this.message.error(this.transloco.translate('errors.fetch_failed'));
          }
        },
        error: (err) => {
          console.error('API Error:', err);
          const errorMessage = err.error.message || this.transloco.translate('errors.fetch_failed');
          this.message.error(errorMessage);
        },
      });
  }

  convertToRoleInput(
    extracted: { site_id: string; user_id: string; role_id: string }[]
  ): { site_ids: string[]; role: string }[] {
    const roleMap = new Map<string, Set<string>>();

    extracted.forEach(item => {
      if (!roleMap.has(item.role_id)) {
        roleMap.set(item.role_id, new Set());
      }
      roleMap.get(item.role_id).add(item.site_id);
    });

    const result: { site_ids: string[]; role: string }[] = [];

    roleMap.forEach((siteSet, roleId) => {
      result.push({
        role: roleId,
        site_ids: Array.from(siteSet),
      });
    });

    return result;
  }

  loadEmployees(currentEmployeeId?: string): void {
    const body = {
      search_text: '',
      page: 1,
      limit: 1000
    };

    this.employeeService.getAllEmployees(body).subscribe({
      next: (res) => {
        const employees: any[] = res.data && res.data.Employees ? res.data.Employees : [];

        // Hiển thị tất cả nhân viên
        this.employeeList = employees.map((emp) => ({
          id: emp.id,
          name: [emp.first_name, emp.mid_name, emp.last_name].filter(Boolean).join(' '),
        }));

        if (!this.employeeList.length) {
          this.message.warning(this.transloco.translate('errors.no_employees_available'));
        }
      },
      error: () => {
        this.employeeList = [];
        this.message.error(this.transloco.translate('errors.employee_load_failed'));
      },
    });
  }

  onSave(): void {
    // if (this.formGroup.invalid) {
    //   Object.values(this.formGroup.controls).forEach(control => {
    //     if (control instanceof FormArray) {
    //       control.controls.forEach(group => {
    //         Object.values((group as FormGroup).controls).forEach(ctrl => {
    //           ctrl.markAsTouched();
    //           ctrl.updateValueAndValidity();
    //         });
    //       });
    //     } else {
    //       control.markAsTouched();
    //       control.updateValueAndValidity();
    //     }
    //   });
    //   return;
    // }

    const { id, roles, email, password, employee_id, branches } = this.formGroup.getRawValue();
    const payload: Partial<User> = {
      id,
      password,
      email,
      employee_id,
      is_verified: true,
      fixed_roles: roles,
      branches: branches.map(branch => ({
        site_ids: branch.site_ids, // Update to site_ids
        role: branch.role,
      })),
    };

    if (!id && password) {
      payload.password = password;
    }

    this.isLoading = true;
    const operation = id
      ? this.userService.updateUser(id, payload)
      : this.userService.createUser(payload);

    operation.pipe(finalize(() => (this.isLoading = false))).subscribe({
      next: (res) => {
        if (res.error === 0) {
          this.message.success(this.transloco.translate(res.msg || 'user.updated'));
          this.router.navigateByUrl('/hrm/user');
        } else {
          this.message.error(res.msg || this.transloco.translate('errors.save_failed'));
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = true;
      }
    });
  }

  onDelete(): void {
    const idControl = this.formGroup.get('id');
    if (!idControl || !idControl.value) return;

    this.isLoading = true;
    this.userService.deleteUser(idControl.value)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.message.success(this.transloco.translate('user.deleted'));
          this.router.navigateByUrl('/hrm/user');
        },
        error: (err) => {
          console.error('Delete Error:', err);
          const errorMessage = err.error.message || this.transloco.translate('errors.delete_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onCancel(): void {
    if (this.formGroup.dirty) {
      this.modal.confirm({
        nzTitle: this.transloco.translate('confirm.cancel.title'),
        nzContent: this.transloco.translate('confirm.cancel.content'),
        nzOnOk: () => this.router.navigateByUrl('/hrm/user'),
      });
    } else {
      this.router.navigateByUrl('/hrm/user');
    }
  }

  private buildRequest(formValue?: any): any {
    return {
      search: '',
      active: true || '',
      page:  '1',
      limit: '20',
    };
  }
  dataRoles = [];
  getRoles(body?: any, page = 1) {
    body = body || this.buildRequest();
    this.isLoading = true;
    this.staffService.getRoles({ ...body, page, limit: '1000' })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          console.log(res.data.roles);
          if (res && res.data) {
            this.dataRoles = res.data.roles;
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.user_load_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }
}