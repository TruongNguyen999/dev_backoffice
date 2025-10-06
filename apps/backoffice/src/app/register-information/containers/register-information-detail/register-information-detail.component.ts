import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { NzMessageService } from 'ng-zorro-antd';
import { BusinessFieldOptions, BusinessTypeOptions, SubscriptionTypeOptions } from '@bepos/models-v1';
import { RegistrationService } from '@bo/core/services/data/registration.service';

@Component({
  selector: 'be-register-information-detail',
  templateUrl: './register-information-detail.component.html',
  styleUrls: ['./register-information-detail.component.scss'],
})
export class RegisterInformationDetailComponent implements OnInit {
  form: FormGroup;
  isLoading = false;
  data: any = null;
  id: string;
  businessFields = BusinessFieldOptions.list();
  businessTypes = BusinessTypeOptions.list();
  subscriptionTypes = SubscriptionTypeOptions.list();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private registrationService: RegistrationService,
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.initForm();
      this.loadRegistrationData();
    } else {
      this.message.error('ID không hợp lệ');
      this.router.navigate(['/register_information']);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      // Company information
      company_code: [{ value: '', disabled: true }],
      company_name: [{ value: '', disabled: true }],
      business_field: [{ value: null, disabled: true }],
      business_type: [{ value: null, disabled: true }],
      tax_code: [{ value: '', disabled: true }],
      website: [{ value: '', disabled: true }],
      subdomain: [{ value: '', disabled: true }],

      // Contact information
      representative_name: [{ value: '', disabled: true }],
      phone: [{ value: '', disabled: true }],
      email: [{ value: '', disabled: true }],
      address: [{ value: '', disabled: true }],
      status: [{ value: 'active', disabled: true }],

      // Introducer information
      introducer_code: [{ value: '', disabled: true }],
      introducer_name: [{ value: '', disabled: true }],

      // Service subscription information
      subscription_type: [{ value: null, disabled: true }],
      subscription_end_date: [{ value: null, disabled: true }],
      user_limit: [{ value: null, disabled: true }],
      unit_limit: [{ value: null, disabled: true }],
    });
  }

  // Number formatter and parser to ensure only numbers
  numberFormatter = (value: number): string => {
    if (value === null || value === undefined) {
      return 'Không giới hạn';
    }
    return value.toString();
  };

  numberParser = (value: string): string => {
    return value.replace(/\D/g, ''); // Remove all non-digits
  };

  // Method to handle back navigation
  goBack(): void {
    this.router.navigate(['/register_information']);
  }

  // Method to navigate to edit page
  goToEdit(): void {
    this.router.navigate(['/register_information/edit', this.id]);
  }

  private loadRegistrationData(): void {
    this.isLoading = true;
    this.registrationService
      .getRegistration(this.id)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res) => {
          if (res && res.error === 0 && res.data) {
            this.data = res.data;
            this.populateForm(res.data);
          } else {
            this.message.error('Không thể tải dữ liệu đăng ký.');
            this.router.navigate(['/register_information']);
          }
        },
        error: (error) => {
          console.error('Load registration error:', error);
          this.message.error('Lỗi khi lấy dữ liệu đăng ký.');
          this.router.navigate(['/register_information']);
        },
      });
  }

  private populateForm(data: any): void {
    this.form.patchValue({
      company_code: data.code || '',
      company_name: data.name || '',
      business_field: data.business_field || null,
      business_type: data.business_type || null,
      tax_code: data.tax_code || '',
      website: data.website || '',
      subdomain: data.subdomain || '',
      representative_name: data.representative_name || '',
      phone: data.phone || '',
      email: data.email || '',
      address: data.address || '',
      status: data.active ? 'active' : 'inactive',
      introducer_code: data.introducer_code || '',
      introducer_name: data.introducer_name || '',
      subscription_type: data.subscription && data.subscription.type ? data.subscription.type : null,
      subscription_end_date: data.subscription && data.subscription.end_date ? new Date(data.subscription.end_date) : null,
      user_limit: data.subscription && data.subscription.user_limit ? data.subscription.user_limit : null,
      unit_limit: data.subscription && data.subscription.unit_limit ? data.subscription.unit_limit : null,
    });
  }

  // Helper methods for display
  getBusinessFieldLabel(value: string): string {
    return value ? BusinessFieldOptions.getLabel(value) : '-';
  }

  getBusinessTypeLabel(value: string): string {
    return value ? BusinessTypeOptions.getLabel(value) : '-';
  }

  getSubscriptionTypeLabel(value: string): string {
    return value ? SubscriptionTypeOptions.getLabel(value) : '-';
  }

  getStatusLabel(active: boolean): string {
    return active ? 'Đang hoạt động' : 'Ngừng hoạt động';
  }

  getStatusClass(active: boolean): string {
    return active ? 'status-active' : 'status-inactive';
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
      return dateString;
    }
  }

  formatSubscriptionLimit(value: any): string {
    if (!value || value === null || value === undefined) {
      return 'Không giới hạn';
    }
    return value.toString();
  }
}