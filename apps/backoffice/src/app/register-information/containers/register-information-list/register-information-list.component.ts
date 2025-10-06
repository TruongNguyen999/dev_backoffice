import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { UserService } from '@bo/core/services/data';
import { RegistrationService } from '@bo/core/services/data/registration.service';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil, tap } from 'rxjs/operators';
import { RegisterInformationCreateComponent } from '../register-information-create/register-information-create.component';
import { AuthService } from '@bo/core/services/data/auth.service';
import { BusinessFieldOptions, RegisterSourceOptions, SubscriptionTypeOptions } from '@bepos/models-v1';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search_text',
  })
  searchText = '';

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'status',
  })
  status?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'business_field',
  })
  businessField?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'introducer_name',
  })
  introducerName?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'register_source',
  })
  registerSource?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'created_from',
  })
  createdFrom?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'created_to',
  })
  createdTo?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'modified_from',
  })
  modifiedFrom?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'modified_to',
  })
  modifiedTo?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'subscription_type',
  })
  subscriptionType?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'subscription_end_from',
  })
  subscriptionEndFrom?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'subscription_end_to',
  })
  subscriptionEndTo?: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-register-information-list',
  templateUrl: './register-information-list.component.html',
  styleUrls: ['./register-information-list.component.scss'],
})
export class RegisterInformationComponent implements OnInit, OnDestroy {
  gridDataSet: any[] = [];
  totalRows = 0;
  isLoading = false;
  readonly reportId = 'registrations';
  filterForm: FormGroup;
  advancedFilterForm: FormGroup;
  showCreateModal = false;
  destroyed$ = new Subject<void>();
  pageSize = 20;
  state: SearchCriteria = new SearchCriteria();

  // Sort
  orderBy: string = '';
  orderDirection: String = '';

  // Filter options
  businessFieldOptions = BusinessFieldOptions.list();
  registerSourceOptions = RegisterSourceOptions.list();
  subscriptionTypeOptions = SubscriptionTypeOptions.list();

  // Advanced filter modal
  showAdvancedFilterModal = false;

  // Reset Password Modal
  isResetPasswordVisible = false;
  isResettingPassword = false;
  resetPasswordForm: FormGroup;
  selectedUser: any = null;
  passwordVisible = false;
  confirmPasswordVisible = false;

  // Success Modal
  isSuccessModalVisible = false;
  newPassword = '';
  passwordFieldVisible = false;

  // Subscription Change Log Panel
  showSubscriptionChangeLogPanel = false;
  selectedSubscriptionId: string = null;

  constructor(
    private header: HeaderService,
    private userService: UserService,
    private registrationService: RegistrationService,
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private modal: NzModalService,
    private message: NzMessageService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    private paramsStorageService: UrlParamsService<SearchCriteria>,
  ) {
    this.filterForm = this.fb.group({
      searchText: [this.state.searchText || ''],
      status: [this.state.status || null],
      business_field: [this.state.businessField || null],
      page: [this.state.page || 1],
    });

    this.advancedFilterForm = this.fb.group({
      introducerName: [this.state.introducerName || ''],
      registerSource: [this.state.registerSource || null],
      createdDateRange: [this.buildDateRange(this.state.createdFrom, this.state.createdTo)],
      modifiedDateRange: [this.buildDateRange(this.state.modifiedFrom, this.state.modifiedTo)],
      subscriptionType: [this.state.subscriptionType || null],
      subscriptionEndDateRange: [this.buildDateRange(this.state.subscriptionEndFrom, this.state.subscriptionEndTo)]
    });

    this.resetPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.header.title = this.transloco.translate('register.title');

    // Get state from URL params
    const defaultState = new SearchCriteria();
    this.state = this.paramsStorageService.get(defaultState);

    // Update form with current state
    this.filterForm.patchValue({
      searchText: this.state.searchText || '',
      status: this.state.status || null,
      business_field: this.state.businessField || null,
      page: this.state.page || 1,
    }, { emitEvent: false });

    // Update advanced form with current state
    this.advancedFilterForm.patchValue({
      introducerName: this.state.introducerName || '',
      registerSource: this.state.registerSource || null,
      createdDateRange: this.buildDateRange(this.state.createdFrom, this.state.createdTo),
      modifiedDateRange: this.buildDateRange(this.state.modifiedFrom, this.state.modifiedTo),
      subscriptionType: this.state.subscriptionType || null,
      subscriptionEndDateRange: this.buildDateRange(this.state.subscriptionEndFrom, this.state.subscriptionEndTo)
    }, { emitEvent: false });

    this.setupFormSubscriptions();
    this.getRegistrations();
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private setupFormSubscriptions(): void {
    // Subscribe to main form changes
    this.filterForm.get('status').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(() => {
        this.onFilterChange();
      });

    this.filterForm.get('business_field').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(() => {
        this.onFilterChange();
      });
  }

  private onFilterChange(): void {
    // Reset to first page when filters change
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  private setState(newState: Partial<SearchCriteria>): void {
    this.state = { ...this.state, ...newState };

    // Manual URL update to bypass UrlParamsService issues
    const queryParams: any = {
      page: this.state.page || 1,
    };

    if (this.state.searchText && this.state.searchText.trim()) {
      queryParams.search_text = this.state.searchText;
    }

    if (this.state.status && this.state.status.trim()) {
      queryParams.status = this.state.status;
    }

    if (this.state.businessField && this.state.businessField.trim()) {
      queryParams.business_field = this.state.businessField;
    }

    if (this.state.introducerName && this.state.introducerName.trim()) {
      queryParams.introducer_name = this.state.introducerName;
    }

    if (this.state.registerSource) {
      queryParams.register_source = this.state.registerSource;
    }

    if (this.state.createdFrom) {
      queryParams.created_from = this.state.createdFrom;
    }

    if (this.state.createdTo) {
      queryParams.created_to = this.state.createdTo;
    }

    if (this.state.modifiedFrom) {
      queryParams.modified_from = this.state.modifiedFrom;
    }

    if (this.state.modifiedTo) {
      queryParams.modified_to = this.state.modifiedTo;
    }

    if (this.state.subscriptionType) {
      queryParams.subscription_type = this.state.subscriptionType;
    }

    if (this.state.subscriptionEndFrom) {
      queryParams.subscription_end_from = this.state.subscriptionEndFrom;
    }

    if (this.state.subscriptionEndTo) {
      queryParams.subscription_end_to = this.state.subscriptionEndTo;
    }

    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams,
      replaceUrl: true,
    });
  }

  private buildState(): Partial<SearchCriteria> {
    return {
      page: this.filterForm.value.page,
      searchText: this.filterForm.value.searchText,
      status: this.filterForm.value.status,
      businessField: this.filterForm.value.business_field,
      introducerName: this.state.introducerName,
      registerSource: this.state.registerSource,
      createdFrom: this.state.createdFrom,
      createdTo: this.state.createdTo,
      modifiedFrom: this.state.modifiedFrom,
      modifiedTo: this.state.modifiedTo,
      subscriptionType: this.state.subscriptionType,
      subscriptionEndFrom: this.state.subscriptionEndFrom,
      subscriptionEndTo: this.state.subscriptionEndTo,
    };
  }

  private buildRequest(): any {
    const request: any = {
      page: this.state.page || 1,
      limit: this.pageSize,
    };

    // Use state values (from URL params) instead of form values
    if (this.state.searchText && this.state.searchText.trim()) {
      request.search = this.state.searchText.trim();
    }

    if (this.state.status && this.state.status.trim()) {
      request.status = this.state.status;
    }

    if (this.state.businessField && this.state.businessField.trim()) {
      request.business_field = this.state.businessField;
    }

    if (this.state.introducerName && this.state.introducerName.trim()) {
      request.introducer_name = this.state.introducerName.trim();
    }

    if (this.state.registerSource) {
      request.register_source = this.state.registerSource;
    }

    if (this.state.createdFrom && this.state.createdTo) {
      request.created_date_from = this.state.createdFrom;
      request.created_date_to = this.state.createdTo;
    }

    if (this.state.modifiedFrom && this.state.modifiedTo) {
      request.modified_date_from = this.state.modifiedFrom;
      request.modified_date_to = this.state.modifiedTo;
    }

    if (this.state.subscriptionType) {
      request.subscription_type = this.state.subscriptionType;
    }

    if (this.state.subscriptionEndFrom && this.state.subscriptionEndTo) {
      request.subscription_end_date_from = this.state.subscriptionEndFrom;
      request.subscription_end_date_to = this.state.subscriptionEndTo;
    }

    if (this.orderDirection) {
      request.orderBy = this.orderBy;
      request.orderDirection = this.orderDirection;
    }
    return request;
  }

  getRegistrations() {
    const body = this.buildRequest();
    this.isLoading = true;
    console.log('body', body);
    this.registrationService.getRegistrations(body)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          if (res && res.data) {
            this.gridDataSet = res.data.map((registration) => ({
              ...registration,
              email: registration.email || '-',
              phone: registration.phone || '-',
              name: registration.name || '-',
              address: registration.address || '-',
              subdomain: registration.subdomain || '-',
              business_field_label: registration.business_field ? BusinessFieldOptions.getLabel(registration.business_field) : '-',
              introducer_code: registration.introducer_code || '-',
              introducer_name: registration.introducer_name || '-',
              register_source: registration.register_source || '-'
            }));
            this.pageSize = res.meta.limit || this.pageSize;
            this.totalRows = res.meta.total || 0;

            // Update state with response page
            if (res.meta.page !== this.state.page) {
              this.setState({ page: res.meta.page });
            }
          }
        },
        error: (error) => {
          console.error('getRegistrations error:', error);
          let errorMsg = this.transloco.translate('errors.user_load_failed');
          
          // Extract error message from response
          if (error.error && error.error.msg) {
            errorMsg = error.error.msg;
          } else if (error.error && error.error.message) {
            errorMsg = error.error.message;
          } else if (error.message) {
            errorMsg = error.message;
          }
          
          this.message.error(errorMsg);
        }
      });
  }


  onSubmit() {
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  onStatusChange() {
    this.onSubmit();
  }

  onBusinessFieldChange() {
    this.onSubmit();
  }

  onPageChange(page: number) {
    this.filterForm.patchValue({ page }, { emitEvent: false });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  onSortChange(sortData: any) {
    if(sortData.direction){
      this.orderBy = sortData.key;
      this.orderDirection = sortData.direction; 
    }else {
      this.orderDirection = ''
    }
    this.getRegistrations();
  }

  toggleActive(id: string, currentActive: boolean): void {
    const newActiveState = !currentActive;
    this.isLoading = true;
    
    // Call appropriate API endpoint
    const apiCall = newActiveState 
      ? this.registrationService.activateRegistration(id)
      : this.registrationService.deactivateRegistration(id);
      
    apiCall.pipe(
      finalize(() => (this.isLoading = false)),
      takeUntil(this.destroyed$)
    )
    .subscribe({
      next: (res: any) => {
        if (res && res.error === 0) {
          this.message.success(
            this.transloco.translate(
              newActiveState ? 'registration.activate_success' : 'registration.deactivate_success'
            )
          );
          this.getRegistrations();
        } else {
          const errorMsg = res && res.msg
            ? this.transloco.translate(res.msg)
            : this.transloco.translate('errors.toggle_active_failed');
          this.message.error(errorMsg);
        }
      },
      error: (error) => {
        console.error('Toggle active error:', error);
        let errorMsg = this.transloco.translate('errors.toggle_active_failed');
        
        // Extract error message from response
        if (error.error && error.error.msg) {
          errorMsg = error.error.msg;
        } else if (error.error && error.error.message) {
          errorMsg = error.error.message;
        } else if (error.message) {
          errorMsg = error.message;
        }
        
        this.message.error(errorMsg);
      },
    });
  }

  approve(id: string) {
    this.isLoading = true;
    this.userService
      .updateUser(id, { active: true })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('register.approve_success'),
          });
          this.getRegistrations();
        },
        error: error => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.approve_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }

  delete(id: string) {
    this.isLoading = true;
    this.userService
      .deleteUser(id)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('register.delete_success'),
          });
          this.getRegistrations();
        },
        error: error => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.delete_failed'),
            nzContent: error.message || '',
          });
        },
      });
  }

  openCreateModal(): void {
    this.router.navigate(['create'], { relativeTo: this.activatedRoute });
  }

  openEditModal(row: any): void {
    this.router.navigate(['edit', row.id], { relativeTo: this.activatedRoute });
  }

  openDetailModal(row: any): void {
    this.router.navigate(['detail', row.id], { relativeTo: this.activatedRoute });
  }

  deleteItem(row: any) {
    this.delete(row.id);
  }

  getBusinessFieldLabel(businessField: string): string {
    return businessField ? BusinessFieldOptions.getLabel(businessField) : '-';
  }

  getRegisterSourceLabel(registerSource: string): string {
    return registerSource ? RegisterSourceOptions.getLabel(registerSource) : '-';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
      return '-';
    }
  }

  // Password Match Validator
  passwordMatchValidator(control: AbstractControl): { [key: string]: any } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  // Reset Password Methods
  openResetPasswordModal(user: any): void {
    this.selectedUser = user;
    this.isResetPasswordVisible = true;
    this.resetPasswordForm.reset();
    this.passwordVisible = false;
    this.confirmPasswordVisible = false;
  }

  closeResetPasswordModal(): void {
    this.isResetPasswordVisible = false;
    this.selectedUser = null;
    this.resetPasswordForm.reset();
  }

  confirmResetPassword(): void {
    if (this.resetPasswordForm.invalid) {
      Object.values(this.resetPasswordForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.isResettingPassword = true;
    const password = this.resetPasswordForm.get('password').value;

    this.registrationService.resetPassword(this.selectedUser.id, password)
      .pipe(
        finalize(() => (this.isResettingPassword = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: (res: any) => {
          if (res && res.error === 0) {
            this.newPassword = password;
            this.isResetPasswordVisible = false;
            this.isSuccessModalVisible = true;
            this.message.success('Đặt lại mật khẩu thành công');
          } else {
            const errorMsg = res && res.msg
              ? this.transloco.translate(res.msg)
              : 'Đặt lại mật khẩu thất bại';
            this.message.error(errorMsg);
          }
        },
        error: (error) => {
          console.error('Reset password error:', error);
          let errorMsg = 'Đặt lại mật khẩu thất bại';
          
          if (error.error && error.error.msg) {
            errorMsg = error.error.msg;
          } else if (error.error && error.error.message) {
            errorMsg = error.error.message;
          } else if (error.message) {
            errorMsg = error.message;
          }
          
          this.message.error(errorMsg);
        },
      });
  }

  // Success Modal Methods
  closeSuccessModal(): void {
    this.isSuccessModalVisible = false;
    this.newPassword = '';
    this.passwordFieldVisible = false;
  }

  copyPassword(): void {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(this.newPassword).then(() => {
        this.message.success('Đã sao chép mật khẩu');
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = this.newPassword;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        this.message.success('Đã sao chép mật khẩu');
      } catch (err) {
        this.message.error('Không thể sao chép mật khẩu');
      }
      document.body.removeChild(textArea);
    }
  }

  // Subscription related methods
  getSubscriptionTypeLabel(row: any): string {
    if (row && row.subscription && row.subscription.type) {
      return SubscriptionTypeOptions.getLabel(row.subscription.type);
    }
    return '-';
  }

  getSubscriptionEndDate(row: any): string {
    if (row && row.subscription && row.subscription.end_date) {
      return this.formatDate(row.subscription.end_date);
    }
    return '-';
  }

  getRemainingDaysText(row: any): string {
    if (!row || !row.subscription || !row.subscription.end_date) {
      return '-';
    }

    try {
      const now = new Date();
      const endDate = new Date(row.subscription.end_date);
      const diffTime = endDate.getTime() - now.getTime();
      
      if (diffTime < 0) {
        return 'Hết hạn';
      }
      
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} ngày`;
    } catch (error) {
      console.error('Error calculating remaining time:', error);
      return '-';
    }
  }

  getRemainingDaysColor(row: any): string {
    if (!row || !row.subscription || !row.subscription.end_date) {
      return 'inherit';
    }

    try {
      const now = new Date();
      const endDate = new Date(row.subscription.end_date);
      const diffTime = endDate.getTime() - now.getTime();
      
      if (diffTime < 0) {
        return '#F97316'; // Orange for expired
      }
      
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      
      if (diffDays <= 7) {
        return '#F97316'; // Orange for less than 7 days
      } else if (diffDays <= 30) {
        return '#EAB300'; // Yellow for less than 30 days
      } else {
        return 'inherit'; // Default text color for more than 30 days
      }
    } catch (error) {
      console.error('Error calculating remaining time color:', error);
      return 'inherit';
    }
  }

  private calculateRemainingDays(row: any): number | null {
    if (!row || !row.subscription || !row.subscription.end_date) {
      return null;
    }

    try {
      const now = new Date();
      const endDate = new Date(row.subscription.end_date);
      
      // Keep exact time for precise calculation
      const diffTime = endDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays;
    } catch (error) {
      console.error('Error calculating remaining days:', error);
      return null;
    }
  }

  // Subscription Change Log Panel Methods
  openSubscriptionChangeLogPanel(row: any): void {
    console.log('Opening change log panel for row:', row);
    if (row && row.subscription && row.subscription.id) {
      console.log('Selected subscription ID:', row.subscription.id);
      this.selectedSubscriptionId = row.subscription.id;
      this.showSubscriptionChangeLogPanel = true;
    } else {
      console.warn('No subscription data found in row:', row);
    }
  }

  closeSubscriptionChangeLogPanel(): void {
    this.showSubscriptionChangeLogPanel = false;
    this.selectedSubscriptionId = null;
  }

  canShowSubscriptionHistory(row: any): boolean {
    return row && row.subscription && row.subscription.id && row.subscription.type;
  }

  // Advanced filter modal methods
  openAdvancedFilterModal(): void {
    // Update form with current state before opening modal
    this.updateAdvancedFilterFormWithState();
    this.showAdvancedFilterModal = true;
  }

  closeAdvancedFilterModal(): void {
    this.showAdvancedFilterModal = false;
  }

  private updateAdvancedFilterFormWithState(): void {
    // Convert UTC dates to local dates for display in form (no timezone conversion needed since params are now UTC)
    const createdDateRange = this.state.createdFrom && this.state.createdTo
      ? [
          new Date(this.state.createdFrom), 
          new Date(this.state.createdTo)
        ]
      : null;

    const modifiedDateRange = this.state.modifiedFrom && this.state.modifiedTo
      ? [
          new Date(this.state.modifiedFrom), 
          new Date(this.state.modifiedTo)
        ]
      : null;

    const subscriptionEndDateRange = this.state.subscriptionEndFrom && this.state.subscriptionEndTo
      ? [
          new Date(this.state.subscriptionEndFrom), 
          new Date(this.state.subscriptionEndTo)
        ]
      : null;

    if (!this.advancedFilterForm) {
      this.advancedFilterForm = this.fb.group({
        introducerName: [this.state.introducerName || ''],
        registerSource: [this.state.registerSource || null],
        createdDateRange: [createdDateRange],
        modifiedDateRange: [modifiedDateRange],
        subscriptionType: [this.state.subscriptionType || null],
        subscriptionEndDateRange: [subscriptionEndDateRange],
      });
    } else {
      this.advancedFilterForm.patchValue({
        introducerName: this.state.introducerName || '',
        registerSource: this.state.registerSource || null,
        createdDateRange: createdDateRange,
        modifiedDateRange: modifiedDateRange,
        subscriptionType: this.state.subscriptionType || null,
        subscriptionEndDateRange: subscriptionEndDateRange,
      });
    }
  }

  applyAdvancedFilters(): void {
    const formValues = this.advancedFilterForm.value;

    // Handle introducer name
    if (formValues.introducerName && formValues.introducerName.trim()) {
      this.state.introducerName = formValues.introducerName.trim();
    } else {
      this.state.introducerName = null;
    }

    // Handle register source
    if (formValues.registerSource) {
      this.state.registerSource = formValues.registerSource;
    } else {
      this.state.registerSource = null;
    }

    // Handle created date range
    if (formValues.createdDateRange && formValues.createdDateRange.length === 2) {
      const fromDate = formValues.createdDateRange[0];
      const toDate = formValues.createdDateRange[1];

      if (fromDate) {
        // Create new date to avoid mutating original
        const fromDateLocal = new Date(fromDate);
        // Always set seconds to 00 for start time
        fromDateLocal.setSeconds(0, 0);
        // Send as UTC time (no timezone conversion)
        this.state.createdFrom = fromDateLocal.toISOString();
      } else {
        this.state.createdFrom = null;
      }

      if (toDate) {
        // Create new date to avoid mutating original
        const toDateLocal = new Date(toDate);
        // Always set seconds to 59 for end time
        toDateLocal.setSeconds(59, 999);
        // Send as UTC time (no timezone conversion)
        this.state.createdTo = toDateLocal.toISOString();
      } else {
        this.state.createdTo = null;
      }
    } else {
      this.state.createdFrom = null;
      this.state.createdTo = null;
    }

    // Handle modified date range
    if (formValues.modifiedDateRange && formValues.modifiedDateRange.length === 2) {
      const fromDate = formValues.modifiedDateRange[0];
      const toDate = formValues.modifiedDateRange[1];

      if (fromDate) {
        // Create new date to avoid mutating original
        const fromDateLocal = new Date(fromDate);
        // Always set seconds to 00 for start time
        fromDateLocal.setSeconds(0, 0);
        // Send as UTC time (no timezone conversion)
        this.state.modifiedFrom = fromDateLocal.toISOString();
      } else {
        this.state.modifiedFrom = null;
      }

      if (toDate) {
        // Create new date to avoid mutating original
        const toDateLocal = new Date(toDate);
        // Always set seconds to 59 for end time
        toDateLocal.setSeconds(59, 999);
        // Send as UTC time (no timezone conversion)
        this.state.modifiedTo = toDateLocal.toISOString();
      } else {
        this.state.modifiedTo = null;
      }
    } else {
      this.state.modifiedFrom = null;
      this.state.modifiedTo = null;
    }

    // Handle subscription type
    if (formValues.subscriptionType) {
      this.state.subscriptionType = formValues.subscriptionType;
    } else {
      this.state.subscriptionType = null;
    }

    // Handle subscription end date range
    if (formValues.subscriptionEndDateRange && formValues.subscriptionEndDateRange.length === 2) {
      const fromDate = formValues.subscriptionEndDateRange[0];
      const toDate = formValues.subscriptionEndDateRange[1];

      if (fromDate) {
        // Create new date to avoid mutating original
        const fromDateLocal = new Date(fromDate);
        // Always set seconds to 00 for start time
        fromDateLocal.setSeconds(0, 0);
        // Send as UTC time (no timezone conversion)
        this.state.subscriptionEndFrom = fromDateLocal.toISOString();
      } else {
        this.state.subscriptionEndFrom = null;
      }

      if (toDate) {
        // Create new date to avoid mutating original
        const toDateLocal = new Date(toDate);
        // Always set seconds to 59 for end time
        toDateLocal.setSeconds(59, 999);
        // Send as UTC time (no timezone conversion)
        this.state.subscriptionEndTo = toDateLocal.toISOString();
      } else {
        this.state.subscriptionEndTo = null;
      }
    } else {
      this.state.subscriptionEndFrom = null;
      this.state.subscriptionEndTo = null;
    }

    // Reset to first page and close modal
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState());
    this.closeAdvancedFilterModal();
    this.getRegistrations();
  }

  clearAdvancedFilters(): void {
    // Clear state
    this.state.introducerName = null;
    this.state.registerSource = null;
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;
    this.state.subscriptionType = null;
    this.state.subscriptionEndFrom = null;
    this.state.subscriptionEndTo = null;

    // Reset form
    this.advancedFilterForm.patchValue({
      introducerName: '',
      registerSource: null,
      createdDateRange: null,
      modifiedDateRange: null,
      subscriptionType: null,
      subscriptionEndDateRange: null,
    });

    // Reset to first page and close modal
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState());
    this.closeAdvancedFilterModal();
    this.getRegistrations();
  }

  resetAdvancedFilters(): void {
    // Reset form to empty values without applying changes
    this.advancedFilterForm.patchValue({
      introducerName: '',
      registerSource: null,
      createdDateRange: null,
      modifiedDateRange: null,
      subscriptionType: null,
      subscriptionEndDateRange: null,
    });
  }

  resetAdvancedFiltersOnly(): void {
    // Clear only advanced filter state values (not main search/status/business field)
    this.state.introducerName = null;
    this.state.registerSource = null;
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;
    this.state.subscriptionType = null;
    this.state.subscriptionEndFrom = null;
    this.state.subscriptionEndTo = null;

    // Reset advanced form
    this.advancedFilterForm.patchValue({
      introducerName: '',
      registerSource: null,
      createdDateRange: null,
      modifiedDateRange: null,
      subscriptionType: null,
      subscriptionEndDateRange: null,
    });

    // Reset to first page, close modal and refresh data
    this.filterForm.patchValue({ page: 1 }, { emitEvent: false });
    this.setState(this.buildState());
    this.closeAdvancedFilterModal();
    this.getRegistrations();
  }

  // Active Filters Management
  hasActiveFilters(): boolean {
    return !!(
      this.getActiveSearchText() ||
      this.getActiveStatusName() ||
      this.getActiveBusinessFieldName() ||
      this.getActiveIntroducerName() ||
      this.getActiveRegisterSourceName() ||
      this.getCreatedDateRangeText() ||
      this.getModifiedDateRangeText() ||
      this.getActiveSubscriptionTypeName() ||
      this.getSubscriptionEndDateRangeText()
    );
  }

  // Helper method to build date range from string dates
  private buildDateRange(fromDate: string, toDate: string): Date[] | null {
    if (!fromDate || !toDate) return null;
    try {
      return [new Date(fromDate), new Date(toDate)];
    } catch (error) {
      return null;
    }
  }

  getActiveSearchText(): string {
    // Get from state which reflects URL query params
    const searchText = this.state.searchText;
    return searchText && searchText.trim() ? searchText.trim() : '';
  }

  getActiveStatusName(): string {
    // Get from state which reflects URL query params
    const status = this.state.status;
    if (!status) return '';
    return status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động';
  }

  getActiveBusinessFieldName(): string {
    // Get from state which reflects URL query params
    const businessFieldId = this.state.businessField;
    if (!businessFieldId) return '';
    const field = this.businessFieldOptions.find(f => f.key === businessFieldId);
    return field ? field.label : '';
  }

  getActiveIntroducerName(): string {
    // Get from state which reflects URL query params
    const introducerName = this.state.introducerName;
    return introducerName && introducerName.trim() ? introducerName.trim() : '';
  }

  getActiveRegisterSourceName(): string {
    // Get from state which reflects URL query params
    const registerSourceId = this.state.registerSource;
    if (!registerSourceId) return '';
    const source = this.registerSourceOptions.find(s => s.key === registerSourceId);
    return source ? source.label : '';
  }

  getCreatedDateRangeText(): string {
    // Get from state which reflects URL query params
    const createdFrom = this.state.createdFrom;
    const createdTo = this.state.createdTo;
    if (!createdFrom || !createdTo) return '';
    const fromDate = new Date(createdFrom);
    const toDate = new Date(createdTo);
    return `${this.formatDateOnly(fromDate)} - ${this.formatDateOnly(toDate)}`;
  }

  getModifiedDateRangeText(): string {
    // Get from state which reflects URL query params
    const modifiedFrom = this.state.modifiedFrom;
    const modifiedTo = this.state.modifiedTo;
    if (!modifiedFrom || !modifiedTo) return '';
    const fromDate = new Date(modifiedFrom);
    const toDate = new Date(modifiedTo);
    return `${this.formatDateOnly(fromDate)} - ${this.formatDateOnly(toDate)}`;
  }

  private formatDateOnly(date: Date): string {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  // Remove individual filters - using setState pattern like industry component
  removeSearchFilter(): void {
    this.filterForm.patchValue({ searchText: '' });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeStatusFilter(): void {
    this.filterForm.patchValue({ status: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeBusinessFieldFilter(): void {
    this.filterForm.patchValue({ business_field: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeIntroducerNameFilter(): void {
    this.state.introducerName = null;
    this.advancedFilterForm.patchValue({ introducerName: '' });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeRegisterSourceFilter(): void {
    this.state.registerSource = null;
    this.advancedFilterForm.patchValue({ registerSource: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeCreatedDateFilter(): void {
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.advancedFilterForm.patchValue({ createdDateRange: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeModifiedDateFilter(): void {
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;
    this.advancedFilterForm.patchValue({ modifiedDateRange: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  getActiveSubscriptionTypeName(): string {
    // Get from state which reflects URL query params
    const subscriptionTypeId = this.state.subscriptionType;
    if (!subscriptionTypeId) return '';
    const subscriptionType = this.subscriptionTypeOptions.find(s => s.key === subscriptionTypeId);
    return subscriptionType ? subscriptionType.label : '';
  }

  getSubscriptionEndDateRangeText(): string {
    // Get from state which reflects URL query params
    const subscriptionEndFrom = this.state.subscriptionEndFrom;
    const subscriptionEndTo = this.state.subscriptionEndTo;
    if (!subscriptionEndFrom || !subscriptionEndTo) return '';
    const fromDate = new Date(subscriptionEndFrom);
    const toDate = new Date(subscriptionEndTo);
    return `${this.formatDateOnly(fromDate)} - ${this.formatDateOnly(toDate)}`;
  }

  removeSubscriptionTypeFilter(): void {
    this.state.subscriptionType = null;
    this.advancedFilterForm.patchValue({ subscriptionType: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  removeSubscriptionEndDateFilter(): void {
    this.state.subscriptionEndFrom = null;
    this.state.subscriptionEndTo = null;
    this.advancedFilterForm.patchValue({ subscriptionEndDateRange: null });
    this.setState(this.buildState());
    this.getRegistrations();
  }

  resetAllFilters(): void {
    // Clear all state values
    this.state.searchText = null;
    this.state.status = null;
    this.state.businessField = null;
    this.state.introducerName = null;
    this.state.registerSource = null;
    this.state.createdFrom = null;
    this.state.createdTo = null;
    this.state.modifiedFrom = null;
    this.state.modifiedTo = null;
    this.state.subscriptionType = null;
    this.state.subscriptionEndFrom = null;
    this.state.subscriptionEndTo = null;
    this.state.page = 1;

    // Reset form controls
    this.filterForm.patchValue({
      searchText: '',
      status: null,
      business_field: null,
      page: 1
    });
    
    this.advancedFilterForm.patchValue({
      introducerName: '',
      registerSource: null,
      createdDateRange: null,
      modifiedDateRange: null,
      subscriptionType: null,
      subscriptionEndDateRange: null,
    });
    
    // Clear state and update URL
    this.setState(this.buildState());
    this.getRegistrations();
  }
}