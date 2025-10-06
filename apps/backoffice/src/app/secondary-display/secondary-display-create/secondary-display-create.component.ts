import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators , FormControl} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BusinessFieldOptions,
  BusinessTypeOptions,
  SubscriptionTypeOptions,
} from '@bepos/models-v1';
import { RegistrationService } from '@bo/core/services/data/registration.service';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import {isEqual} from 'lodash-es';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
// import { SiteService } from '@bo/core/services/data/site.service';
// import { AppContext } from '@bo/core/services/app-context.service';
import { Subject } from 'rxjs';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { SECONDARY_DISPLAY_PAGES } from '../constants/secondarydisplay.constants';

@Component({
  selector: 'be-secondary-display-create',
  templateUrl: './secondary-display-create.component.html',
  styleUrls: ['./secondary-display-create.component.scss'],
})
export class SecondaryDisplayCreateComponent implements OnInit {
  // private destroy$ = new Subject<void>();
  form: FormGroup;
  isLoading = false;
  businessFields = BusinessFieldOptions.list();
  businessTypes = BusinessTypeOptions.list();
  subscriptionTypes = SubscriptionTypeOptions.list();
  showPassword = false;
  showConfirmPassword = false;
  id: string;
  isEdit: boolean = false; // ID của registration đang edit
  private originalData: any = {};
  roles: string[] = [];
  currentIndex = 0;
  interval: any;
  autoSlideTime = 3000; 
  currentPage = SECONDARY_DISPLAY_PAGES;
  title = '';
  siteOptions: { label: string; value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private registrationService: RegistrationService,
    private transloco: TranslocoService,
    private modalService: NzModalService,
    // private siteService: SiteService,
    // private appContext: AppContext
    private sanitizer: DomSanitizer
  ) {
    // this.loadSiteOptions();
  }

  // get sites(): FormControl {
  //   return this.form.get('sites_id') as FormControl;
  // }

  // loadSiteOptions(): void {
  //     this.appContext.companyId$
  //       .pipe(
  //         switchMap(companyId => this.siteService.getSitesByCompany(companyId)),
  //         takeUntil(this.destroy$)
  //       )
  //       .subscribe(
  //         (sites) => {
  //           console.log('===================================>', sites);
  //           if (sites && sites.length > 0) {
  //             this.siteOptions = sites.map(site => ({
  //               label: site.name,
  //               value: site.id
  //             }));
  //           } else {
  //             this.siteOptions = [];
  //           }
  //         },
  //         (error) => {
  //           console.error('Error loading sites:', error);
  //           this.siteOptions = [];
  //         }
  //       );
  //   }

  onDelete(staff: any) {
    this.modalService.confirm({
      nzTitle: 'Xóa màn hình phụ?',
      nzContent: `<span>Màn hình phụ có mã <strong>${'sss'}</strong> sẽ không còn hiển thị trong màn hình phụ đã lưu.</span><br/><span>Bạn có chắc chắn muốn xóa?</span>`,
      nzOkText: this.transloco.translate('delete'),
      nzCancelText: this.transloco.translate('cancel'),
      nzOnOk: () => {
        // this.staffService.deleteUser(staff.id).subscribe(
        //   () => {
        //     // Xóa thành công, làm mới bảng
        //     this.onSubmit();
        //     this.modalService.success({
        //       nzTitle: this.transloco.translate('delete_success'),
        //       nzContent: this.transloco.translate('delete_success_content'),
        //     });
        //   },
        //   (error) => {
        //     // Xử lý lỗi
        //     console.error('Error deleting staff:', error);
        //     this.modalService.error({
        //       nzTitle: this.transloco.translate('delete_error'),
        //       nzContent: this.transloco.translate('delete_error_content'),
        //     });
        //   }
        // );
      },
    });
  }

  // Method to handle back navigation
  goBack(): void {
    this.router.navigate(['/register_information']);
  }

  // Number formatter and parser to ensure only numbers
  numberFormatter = (value: number): string => {
    return value ? value.toString() : '';
  };

  numberParser = (value: string): string => {
    return value.replace(/\D/g, ''); // Remove all non-digits
  };

  // Helper method to mark all form controls as touched
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control) {
        control.markAsTouched();

        if (control instanceof FormGroup) {
          this.markFormGroupTouched(control);
        }
      }
    });
  }

  // Getter methods for form controls
  get companyNameControl() {
    return this.form.get('company_name');
  }
  get businessFieldControl() {
    return this.form.get('business_field');
  }
  get businessTypeControl() {
    return this.form.get('business_type');
  }
  get taxCodeControl() {
    return this.form.get('tax_code');
  }
  get websiteControl() {
    return this.form.get('website');
  }
  get subdomainControl() {
    return this.form.get('subdomain');
  }
  get representativeNameControl() {
    return this.form.get('representative_name');
  }
  get phoneControl() {
    return this.form.get('phone');
  }
  get emailControl() {
    return this.form.get('email');
  }
  get addressControl() {
    return this.form.get('address');
  }
  get passwordControl() {
    return this.form.get('password');
  }
  get confirmPasswordControl() {
    return this.form.get('confirm_password');
  }
  get introducerCodeControl() {
    return this.form.get('introducer_code');
  }
  get introducerNameControl() {
    return this.form.get('introducer_name');
  }
  get subscriptionTypeControl() {
    return this.form.get('subscription_type');
  }
  get subscriptionEndDateControl() {
    return this.form.get('subscription_end_date');
  }
  get userCountControl() {
    return this.form.get('user_limit');
  }
  get unitCountControl() {
    return this.form.get('unit_limit');
  }

  ngOnInit(): void {
    // Get isEdit ID from route params
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    this.initForm();

    if (this.isEdit) {
      this.loadRegistrationData();
    }

    this.startAutoSlide(this.autoSlideTime);
    this.form = this.fb.group({
      sites: [null],    
      firstName: [''],
      lastName: ['']
    });
    this.route.url.subscribe(url => {
      const path = url[0].path;
      this.currentPage = this.currentPage.find(page => page.url === path);
    });
  }

  private initForm(): void {
    // Calculate default end date: 7 days from now at current time
    const defaultEndDate = new Date();
    defaultEndDate.setDate(defaultEndDate.getDate() + 7);

    this.form = this.fb.group({
      // Company information (Left column)
      code: [{ value: '', disabled: true }], // Read-only, auto-generated
      company_name: ['', [Validators.required, Validators.maxLength(255)]],
      business_field: [null],
      business_type: [null],
      tax_code: [
        '',
        [Validators.pattern(/^\d{10}(-\d{3})?$/), Validators.maxLength(255)],
      ],
      website: [
        '',
        [Validators.pattern(/^https?:\/\/.+/), Validators.maxLength(255)],
      ],
      subdomain: ['', [Validators.maxLength(255)]],

      // Introducer information
      introducer_code: ['', [Validators.maxLength(50)]],
      introducer_name: ['', [Validators.maxLength(255)]],

      // Contact information (Right column)
      representative_name: [
        '',
        [Validators.required, Validators.maxLength(255)],
      ],
      phone: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-5]|9[0-9])[0-9]{7}$/,
          ),
        ],
      ],
      email: [
        '',
        [Validators.required, Validators.email, Validators.maxLength(255)],
      ],
      address: ['', [Validators.required, Validators.maxLength(255)]],
      status: ['active'], // Default to active
      
      // Password fields - only for create mode
      password: [
        '',
        this.isEdit ? [] : [Validators.required, Validators.minLength(6)],
      ],
      confirm_password: ['', this.isEdit ? [] : [Validators.required]],

      // Service subscription information (Full width)
      subscription_type: [this.isEdit ? null : 'trial', Validators.required],
      subscription_end_date: [
        this.isEdit ? null : defaultEndDate,
        Validators.required,
      ],
      user_limit: [null, [Validators.min(1)]], // Optional but must be > 0 if provided
      unit_limit: [null, [Validators.min(1)]], // Optional but must be > 0 if provided
    });

    // Add confirm password validator for create mode
    if (!this.isEdit) {
      this.form
        .get('confirm_password')
        .setValidators([
          Validators.required,
          this.confirmPasswordValidator.bind(this),
        ]);
    }

    // Update validation when password changes
    this.form.get('password').valueChanges.subscribe(() => {
      if (!this.isEdit) {
        this.form.get('confirm_password').updateValueAndValidity();
      }
    });
  }

  private confirmPasswordValidator(control: any): any {
    if (!control.value) {
      return null; // Let required validator handle empty values
    }
    
    const passwordControl = this.form && this.form.get('password');
    const password = passwordControl && passwordControl.value;
    if (password && control.value !== password) {
      return { confirmPassword: true };
    }
    
    return null;
  }

  private loadRegistrationData(): void {
    this.isLoading = true;
    this.registrationService
      .getRegistration(this.id)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: res => {
          if (res && res.error === 0 && res.data) {
            const data = res.data;
            this.originalData = {
              code: data.code || '',
              company_name: data.name || '',
              business_field: data.business_field || null,
              business_type: data.business_type || null,
              tax_code: data.tax_code || '',
              website: data.website || '',
              subdomain: data.subdomain || '',
              representative_name: data.representative_name || '',
              introducer_code: data.introducer_code || '',
              introducer_name: data.introducer_name || '',
              phone: data.phone || '',
              email: data.email || '',
              address: data.address || '',
              status: data.active ? 'active' : 'inactive',
              subscription_type:
                data.subscription && data.subscription.type
                  ? data.subscription.type
                  : null,
              subscription_end_date:
                data.subscription && data.subscription.end_date
                  ? new Date(data.subscription.end_date)
                  : null,
              user_limit:
                data.subscription && data.subscription.user_limit
                  ? data.subscription.user_limit
                  : null,
              unit_limit:
                data.subscription && data.subscription.unit_limit
                  ? data.subscription.unit_limit
                  : null,
            }
            this.form.patchValue(this.originalData);
          } else {
            this.message.error('Không thể tải dữ liệu đăng ký.');
            this.router.navigate(['/register_information']);
          }
        },
        error: error => {
          console.error('Load registration error:', error);
          this.message.error('Lỗi khi lấy dữ liệu đăng ký.');
          this.router.navigate(['/register_information']);
        },
      });
  }

  onSubmit(): void {
    // Always mark all fields as touched to trigger validation display
    this.markFormGroupTouched(this.form);

    // Check form validity after marking as touched
    if (this.form.invalid) {
      // Log invalid fields for debugging
      const invalidFields = [];
      Object.keys(this.form.controls).forEach(key => {
        const control = this.form.get(key);
        if (control && control.invalid) {
          const errors = Object.keys(control.errors || {});
          invalidFields.push({
            field: key,
            errors: errors,
            value: control.value,
          });
        }
      });
      
      console.log('Invalid fields:', invalidFields);
      this.message.error(
        'Vui lòng kiểm tra và điền đầy đủ thông tin bắt buộc!',
      );
      return;
    }

    this.isLoading = true;
    const formValue = this.form.getRawValue(); // Use getRawValue to get disabled fields

    const payload = {
      company_name: formValue.company_name,
      business_field: formValue.business_field,
      business_type: formValue.business_type,
      tax_code: formValue.tax_code || null,
      website: formValue.website || null,
      subdomain: formValue.subdomain,
      introducer_code: formValue.introducer_code || null,
      introducer_name: formValue.introducer_name || null,
      representative_name: formValue.representative_name,
      phone: formValue.phone,
      email: formValue.email,
      address: formValue.address,
      active: formValue.status === 'active',
      subscription_type: formValue.subscription_type,
      subscription_end_date: formValue.subscription_end_date
        ? formValue.subscription_end_date.toISOString()
        : null,
      subscription_user_limit: formValue.user_limit || null,
      subscription_unit_limit: formValue.unit_limit || null,
    };
      
    // Add password for new registrations
    if (!this.isEdit) {
      payload['password'] = formValue.password;
    }

    if (this.isEdit && isEqual) {
      this.message.success(this.transloco.translate('updated_successfully'));
      this.router.navigate(['/register_information']);
      return
    }
    const apiCall = this.isEdit
      ? this.registrationService.updateRegistration(this.id, payload)
      : this.registrationService.createRegistration(payload);

    apiCall.pipe(finalize(() => (this.isLoading = false))).subscribe({
      next: res => {
        if (res && res.error === 0) {
          const successMessage = this.isEdit
            ? 'Cập nhật thông tin đăng ký thành công!'
            : 'Tạo thông tin khách hàng thành công!';
          this.message.success(successMessage);
          this.router.navigate(['/register_information']);
        } else {
          this.message.error(res.msg || 'Có lỗi xảy ra!');
        }
      },
      error: error => {
        console.error('Submit error:', error);
        let errorMsg = 'Có lỗi xảy ra khi lưu thông tin!';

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

  // carousel
  startAutoSlide(time: number): void {
    this.stopAutoSlide(); // dừng interval cũ nếu có
    this.interval = setInterval(() => {
      this.next(true);
    }, time);
  }

  stopAutoSlide(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  onSpeedChange(event: any): void {
    const time = Number(event.target.value);
    this.autoSlideTime = time;
    this.startAutoSlide(time);
  }

  ngOnDestroy(): void {
    clearInterval(this.interval);
    this.objectUrls.forEach(u => URL.revokeObjectURL(u));
    this.objectUrls = [];
  }

  @Input() maxFiles = 9;
  @Input() showPreview = true;
  @Output() filesChange = new EventEmitter<File[]>();

  previews: SafeUrl[] = [];
  files: File[] = [];
  ariaLabel = 'Thêm hình ảnh';
  private objectUrls: string[] = [];

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    const incoming = Array.from(input.files);

    const prevCount = this.files.length;

    // cộng dồn với file cũ, rồi giới hạn theo maxFiles
    const combined = [...this.files, ...incoming].slice(0, this.maxFiles);
    this.files = combined;

    // rebuild previews
    this.generatePreviews();

    // nếu có thêm file mới thì nhảy tới ảnh mới nhất (last)
    if (this.files.length > prevCount) {
      this.currentIndex = Math.max(0, this.previews.length - 1);
    } else {
      // nếu không phải add (ví dụ chọn lại mà bị truncated), clamp currentIndex
      this.currentIndex = Math.min(this.currentIndex, Math.max(0, this.previews.length - 1));
    }

    this.filesChange.emit(this.files);

    // reset input để có thể chọn cùng file lại
    input.value = '';
  }

  get filesCountText(): string {
    if (!this.files || this.files.length === 0) return '0 ảnh';
    return `${this.files.length} ảnh`;
  }

  private generatePreviews() {
    // revoke tất cả objectURL cũ
    this.objectUrls.forEach(u => {
      try { URL.revokeObjectURL(u); } catch (e) {}
    });
    this.objectUrls = [];
    this.previews = [];

    if (!this.showPreview) return;

    for (const f of this.files) {
      try {
        const url = URL.createObjectURL(f);
        this.objectUrls.push(url);
        this.previews.push(this.sanitizer.bypassSecurityTrustUrl(url));
      } catch (err) {
        // ignore
      }
    }
  }


  removeFile(index: number) {
    if (index < 0 || index >= this.files.length) return;

    // xóa file ở mảng files
    this.files.splice(index, 1);

    // rebuild previews (generatePreviews sẽ revoke old urls và tạo lại)
    this.generatePreviews();

    // đảm bảo currentIndex nằm trong range hợp lệ
    if (this.previews.length === 0) {
      this.currentIndex = 0;
    } else {
      this.currentIndex = Math.min(this.currentIndex, this.previews.length - 1);
    }

    this.filesChange.emit(this.files);
    this.next(true)
  }
  
  canAddMore(): boolean {
    return this.files.length < this.maxFiles;
  }

  next(init: boolean) {
    if (this.previews.length === 0) return;
    if(!init) {
      this.stopAutoSlide();
    }
    this.currentIndex = (this.currentIndex + 1) % this.previews.length;
  }

  prev() {
    if (this.previews.length === 0) return;
    this.stopAutoSlide();
    this.currentIndex = (this.currentIndex - 1 + this.previews.length) % this.previews.length;
  }


  // only show one image
  @Output() fileChange = new EventEmitter<File | null>();

  file: File | null = null;
  preview: SafeUrl | null = null;
  private objectUrl: string | null = null;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const f = input.files[0];
    this.setFile(f);

    this.fileChange.emit(this.file);
    input.value = ''; // reset input
  }

  private setFile(f: File) {
    if (this.objectUrl) {
      try { URL.revokeObjectURL(this.objectUrl); } catch {}
    }
    this.file = f;
    this.objectUrl = URL.createObjectURL(f);
    this.preview = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);
  }

  removeFileOnly() {
    if (this.objectUrl) {
      try { URL.revokeObjectURL(this.objectUrl); } catch {}
    }
    this.file = null;
    this.preview = null;
    this.objectUrl = null;

    this.fileChange.emit(null);
  }
}
