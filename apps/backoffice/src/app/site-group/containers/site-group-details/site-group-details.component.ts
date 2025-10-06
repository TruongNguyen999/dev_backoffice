import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { IUpdateBrandParams, Brand, BusinessFieldOptions } from '@bepos/models-v1';
import { BrandService, SiteService } from '@bo/core/services/data';
import { AddressService } from '@bo/core/services/data/address.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { FileService } from '@bo/core/services/data/file.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { UtilsService } from '@bo/core/services/utils/utils.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { NzModalService } from 'ng-zorro-antd';

interface UploadedFile {
  filePath: string;
  filename: string;
  storedFilename: string;
  urlPath: string;
}

interface Policy {
  id?: string;
  name: string;
  createdDate: Date;
  status: boolean;
  files: UploadedFile[];
  sites: string[];
}

@Component({
  selector: 'be-site-group-details',
  templateUrl: './site-group-details.component.html',
  styleUrls: ['./site-group-details.component.scss'],
})
export class SiteGroupDetailsComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<any>;
  @Input() brandId?: string;
  employeeList: { id: string; name: string }[] = [];

  isEditMode: boolean = false;
  formGroup: FormGroup;
  logoPreview: string | null = null;
  previewVisible = false;
  statusOptions: { value: string; label: string }[] = [
    { value: 'true', label: 'Đang hoạt động' },
    { value: 'false', label: 'Ngừng hoạt động' },
  ];

  businessFieldOptions = BusinessFieldOptions.list().map(item => ({
    label: item.label,
    value: item.key
  }));

  // policy form
  sites: any[] = [];
  isPolicyDrawerVisible = false;
  policyForm: FormGroup;
  isAllSitesSelected = false;
  uploadedFiles: UploadedFile[] = [];
  // policies property is managed by getter and setter below

  // filter table policies
  searchQuery: string = '';
  selectedStatus: boolean | null = null;
  filteredPolicies: Policy[] = [];
  allPolicies: Policy[] = [];
  StatusList = [
    { value: true, name: 'Đang áp dụng' },
    { value: false, name: 'Ngừng áp dụng' }
  ];

  set policies(value: Policy[]) {
    this.allPolicies = value;
    this.filterPolicies();
  }
  get policies(): Policy[] {
    return this.filteredPolicies;
  }

  // Add filtering method
  filterPolicies(): void {
    let filtered = [...this.allPolicies];

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(policy =>
        policy.name.toLowerCase().includes(query) ||
        this.formatDate(policy.createdDate).includes(query)
      );
    }

    // Filter by status
    if (this.selectedStatus !== null) {
      filtered = filtered.filter(policy => policy.status === this.selectedStatus);
    }

    this.filteredPolicies = filtered;
  }

  // Helper method to format date for searching
  private formatDate(date: Date): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN');
  }


  constructor(
    private fb: FormBuilder,
    private siteGroupService: SiteGroupService,
    private employeeService: EmployeeService,
    private addressService: AddressService,
    private fileService: FileService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private utils: UtilsService,
    private siteService: SiteService,
    private modal: NzModalService,
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      name: [null, Validators.required],
      code: [null, [Validators.required]],
      phone: [null, [Validators.required]],
      taxNumber: [null],
      notes: [null],
      subdomain: [null, Validators.required],
      website: [null],
      address: [null],
      email: [null],
      representative: [null, this.uuidValidator()],
      logo: [null],
      active: [null],
      businessType: [null],
      startTime: [null],
      endTime: [null],
    });
  }

  // Form control getters
  get name(): FormControl { return this.formGroup.get('name') as FormControl; }
  get code(): FormControl { return this.formGroup.get('code') as FormControl; }
  get phone(): FormControl { return this.formGroup.get('phone') as FormControl; }
  get taxNumber(): FormControl { return this.formGroup.get('taxNumber') as FormControl; }
  get subdomain(): FormControl { return this.formGroup.get('subdomain') as FormControl; }
  get website(): FormControl { return this.formGroup.get('website') as FormControl; }
  get address(): FormControl { return this.formGroup.get('address') as FormControl; }
  get email(): FormControl { return this.formGroup.get('email') as FormControl; }
  get representative(): FormControl { return this.formGroup.get('representative') as FormControl; }
  get id(): FormControl { return this.formGroup.get('id') as FormControl; }
  get businessType(): FormControl { return this.formGroup.get('businessType') as FormControl; }
  get startTime(): FormControl { return this.formGroup.get('startTime') as FormControl; }
  get endTime(): FormControl { return this.formGroup.get('endTime') as FormControl; }
  get active(): FormControl { return this.formGroup.get('active') as FormControl; }

  uuidValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      return uuidPattern.test(value) ? null : { invalidUuid: true };
    };
  }

  ngOnInit() {
    this.formGroup.valueChanges.subscribe(() => {
      this.validateTimeRange();
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.brandId = id;
        this.getBrandDetail();
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });

    this.loadEmployees();
    this.loadSites();
  }

  validateTimeRange() {
    const startTime = this.startTime.value;
    const endTime = this.endTime.value;

    if (startTime && endTime && startTime >= endTime) {
      this.message.error(this.transloco.translate('brand.invalid_time_range'));
      this.startTime.setErrors({ invalidRange: true });
      this.endTime.setErrors({ invalidRange: true });
    } else {
      this.startTime.setErrors(null);
      this.endTime.setErrors(null);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('pendingValue' in changes && this.pendingValue) {
      this.patchPendingValue();
    }
  }

  patchPendingValue(): void {
    if (this.pendingValue) {
      const patchValue = {
        id: this.pendingValue.id || null,
        name: this.pendingValue.name || '',
        taxNumber: this.pendingValue.taxNumber || '',
        notes: this.pendingValue.notes || '',
        subdomain: this.pendingValue.subdomain || '',
        website: this.pendingValue.website || '',
        address: this.pendingValue.address || '',
        email: this.pendingValue.email || '',
        recipient: this.pendingValue.recipient || null,
        representative: this.pendingValue.representative || null,
        operatingHours: this.pendingValue.operatingHours || null,
        lastEdited: this.pendingValue.lastEdited || new Date().toLocaleString(),
        editedBy: this.pendingValue.editedBy || 'Unknown',
        logo: this.pendingValue.logo || null,
        active: this.pendingValue.active !== undefined ? this.pendingValue.active : false,
        isWholesale: this.pendingValue.isWholesale !== undefined ? this.pendingValue.isWholesale : false,
        fileBusinessLicense: Array.isArray(this.pendingValue.fileBusinessLicense) ? this.pendingValue.fileBusinessLicense : [],
        parent: this.pendingValue.parent || null,
        businessTypes: Array.isArray(this.pendingValue.businessTypes) ? this.pendingValue.businessTypes : [],
        returnPolicy: this.pendingValue.returnPolicy || '',
        shippingPolicy: this.pendingValue.shippingPolicy || '',
        province: this.pendingValue.province || null,
        district: this.pendingValue.district || null,
        ward: this.pendingValue.ward || null,
        startTime: null,
        endTime: null,
      };

      if (this.pendingValue.startTime) {
        const [hours, minutes, seconds] = this.pendingValue.startTime.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, seconds || 0, 0);
        patchValue.startTime = date;
      }

      if (this.pendingValue.endTime) {
        const [hours, minutes, seconds] = this.pendingValue.endTime.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, seconds || 0, 0);
        patchValue.endTime = date;
      }

      this.formGroup.patchValue(patchValue);

      if (this.pendingValue.logo && typeof this.pendingValue.logo === 'string') {
        this.logoPreview = this.pendingValue.logo;
      }
    }
  }

  getBrandDetail(): void {
    if (!this.brandId) return;
    this.isLoading = true;
    this.siteGroupService
      .findOne(this.brandId)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (brand: any) => {
          const brandData = brand.data && brand.data.siteGroup ? brand.data.siteGroup : brand;

          const patchValue = {
            id: brandData.id || null,
            name: brandData.name || '',
            code: brandData.code || '',
            phone: brandData.phone || '',
            taxNumber: brandData.tax_number || '',
            notes: brandData.notes || '',
            subdomain: brandData.subdomain || '',
            website: brandData.website || '',
            address: brandData.address || '',
            email: brandData.email || '',
            representative: brandData.representative || null,
            logo: brandData.logo || null,
            active: (brandData.active !== undefined ? brandData.active : false).toString(),
            businessType: brandData.business_type,
            startTime: null,
            endTime: null,
          };

          if (brandData.start_time) {
            const [hours, minutes, seconds] = brandData.start_time.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, seconds || 0, 0);
            patchValue.startTime = date;
          }

          if (brandData.end_time) {
            const [hours, minutes, seconds] = brandData.end_time.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, seconds || 0, 0);
            patchValue.endTime = date;
          }

          this.formGroup.patchValue(patchValue);

          if (brandData.logo && typeof brandData.logo === 'string' && brandData.logo.trim() !== '') {
            this.logoPreview = brandData.logo;
            const img = new Image();
            img.src = this.utils.getFullImageUrl(this.logoPreview);
            img.onload = () => console.log('Logo image loaded successfully:', this.logoPreview);
            img.onerror = () => {
              console.error('Failed to load logo image:', this.logoPreview);
              this.message.error(this.transloco.translate('brand.logo_load_failed'));
              this.logoPreview = null;
              this.formGroup.patchValue({ logo: null });
            };
          } else {
            console.warn('No valid logo found in brandData:', brandData.logo);
            this.logoPreview = null;
            this.formGroup.patchValue({ logo: null });
          }

          if (brand.data.siteGroupPolicies) {
            this.policies = brand.data.siteGroupPolicies.map(policy => {
              // Handle policies array that might be string or already parsed
              let parsedPolicies = policy.policies;
              if (typeof policy.policies === 'string') {
                try {
                  parsedPolicies = JSON.parse(policy.policies);
                } catch {
                  parsedPolicies = []; // fallback if JSON parse fails
                }
              }

              // Handle available_at_sites that might be string or already parsed
              let parsedSites = policy.available_at_sites;
              if (typeof policy.available_at_sites === 'string') {
                try {
                  parsedSites = JSON.parse(policy.available_at_sites);
                } catch {
                  parsedSites = []; // fallback if JSON parse fails
                }
              }

              return {
                id: policy.id,
                name: policy.name,
                createdDate: new Date(policy.created_date),
                status: policy.active,
                files: Array.isArray(parsedPolicies) ? parsedPolicies.map(path => ({
                  urlPath: path,
                  filename: path.split('/').pop() || '',
                  filePath: path,
                  storedFilename: path.split('/').pop() || ''
                })) : [],
                sites: Array.isArray(parsedSites) ? parsedSites : []
              };
            });
          }
        },
        error: (error) => {
          this.message.error(
            this.transloco.translate('errors.fetch_failed', { message: error.message })
          );
          this.logoPreview = null;
          this.formGroup.patchValue({ logo: null });
          this.formGroup.patchValue({ fileBusinessLicense: [] });
        },
      });
  }

  loadEmployees(): void {
    const body = {
      search_text: '',
      page: 1,
      limit: 1000,
    };

    this.employeeService.getAllEmployees(body).subscribe({
      next: (res) => {
        const employees: any[] = res.data && res.data.Employees ? res.data.Employees : [];
        this.employeeList = employees.map((emp) => ({
          id: emp.id,
          name: [emp.first_name, emp.mid_name, emp.last_name].filter(Boolean).join(' '),
        }));
        const representativeControl = this.formGroup.get('representative');
        if (this.employeeList.length > 0 && (!representativeControl || !representativeControl.value)) {
          this.formGroup.patchValue({ representative: this.employeeList[0].id });
        } else if (!this.employeeList.length) {
          this.formGroup.patchValue({ representative: null });
          this.message.warning(this.transloco.translate('errors.no_employees_available'));
        }
      },
      error: () => {
        this.employeeList = [];
        this.formGroup.patchValue({ representative: null });
        this.message.error(this.transloco.translate('errors.employee_load_failed'));
      },
    });
  }

  formatTime(date: Date | null): string | null {
    if (!date || isNaN(date.getTime())) return null;
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  }

  loadSites() {
    const body = {
      limit: 50000, // hoặc tuỳ theo nhu cầu
      page: 1,
      search: '',
    };
    this.siteService.getAllSite(body).subscribe(res => {

      this.sites = res.data.Sites || [];
    });
  }
}