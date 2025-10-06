import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { IUpdateBrandParams, Brand } from '@bepos/models-v1';
import { BrandService } from '@bo/core/services/data';
import { AddressService } from '@bo/core/services/data/address.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { FileService } from '@bo/core/services/data/file.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { UtilsService } from '@bo/core/services/utils/utils.service';

@Component({
  selector: 'be-brand-create',
  templateUrl: './brand-create.component.html',
  styleUrls: ['./brand-create.component.scss'],
})
export class BrandCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<any>;
  @Input() brandId?: string;
  branchList: { id: string; name: string }[] = [];
  employeeList: { id: string; name: string }[] = [];

  formGroup: FormGroup;
  logoPreview: string | null = null;
  previewVisible = false;
  businessLicensePreviewUrls: string[] = [];
  businessLicensePreviewVisible = false;
  selectedBusinessLicensePreview: string | null = null;

  isAddressModalVisible = false;
  provinces: { code: string; name: string }[] = [];
  districts: { code: string; name: string }[] = [];
  wards: { code: string; name: string }[] = [];
  selectedProvince: string | null = null;
  selectedDistrict: string | null = null;

  recipientOptions: { value: string; label: string }[] = [];
  businessTypeOptions: { value: string; label: string }[] = [
    { value: 'type1', label: 'Type 1' },
    { value: 'type2', label: 'Type 2' },
    { value: 'type3', label: 'Type 3' },
  ];

  constructor(
    private fb: FormBuilder,
    private brandService: BrandService,
    private employeeService: EmployeeService,
    private addressService: AddressService,
    private fileService: FileService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private utils: UtilsService
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      name: [null, Validators.required],
      taxId: [null],
      notes: [null],
      subdomain: [null, Validators.required],
      website: [null],
      address: [null],
      email: [null],
      recipient: [null],
      representative: [null, this.uuidValidator()],
      operatingHours: [null],
      lastEdited: [{ value: null, disabled: true }],
      editedBy: [{ value: null, disabled: true }],
      logo: [null],
      active: [false],
      isWholesale: [false],
      fileBusinessLicense: [[]], // Updated to handle array of URLs
      parent: [null, this.uuidValidator()],
      businessTypes: [[]],
      startTime: [null],
      endTime: [null],
      returnPolicy: [''],
      shippingPolicy: [''],
      province: [null],
      district: [null],
      ward: [null],
    });
  }

  // Form control getters
  get name(): FormControl { return this.formGroup.get('name') as FormControl; }
  get taxId(): FormControl { return this.formGroup.get('taxId') as FormControl; }
  get subdomain(): FormControl { return this.formGroup.get('subdomain') as FormControl; }
  get website(): FormControl { return this.formGroup.get('website') as FormControl; }
  get address(): FormControl { return this.formGroup.get('address') as FormControl; }
  get email(): FormControl { return this.formGroup.get('email') as FormControl; }
  get recipient(): FormControl { return this.formGroup.get('recipient') as FormControl; }
  get representative(): FormControl { return this.formGroup.get('representative') as FormControl; }
  get operatingHours(): FormControl { return this.formGroup.get('operatingHours') as FormControl; }
  get lastEdited(): FormControl { return this.formGroup.get('lastEdited') as FormControl; }
  get editedBy(): FormControl { return this.formGroup.get('editedBy') as FormControl; }
  get id(): FormControl { return this.formGroup.get('id') as FormControl; }
  get isWholesale(): FormControl { return this.formGroup.get('isWholesale') as FormControl; }
  get parent(): FormControl { return this.formGroup.get('parent') as FormControl; }
  get businessTypes(): FormControl { return this.formGroup.get('businessTypes') as FormControl; }
  get startTime(): FormControl { return this.formGroup.get('startTime') as FormControl; }
  get endTime(): FormControl { return this.formGroup.get('endTime') as FormControl; }
  get returnPolicy(): FormControl { return this.formGroup.get('returnPolicy') as FormControl; }
  get shippingPolicy(): FormControl { return this.formGroup.get('shippingPolicy') as FormControl; }
  get active(): FormControl { return this.formGroup.get('active') as FormControl; }
  get fileBusinessLicense(): FormControl { return this.formGroup.get('fileBusinessLicense') as FormControl; }
  get province(): FormControl { return this.formGroup.get('province') as FormControl; }
  get district(): FormControl { return this.formGroup.get('district') as FormControl; }
  get ward(): FormControl { return this.formGroup.get('ward') as FormControl; }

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
        this.brandId = id;
        this.getBrandDetail();
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });

    this.loadBranches();
    this.loadEmployees();
    this.loadProvinces();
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
        taxId: this.pendingValue.taxId || '',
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
      if (Array.isArray(this.pendingValue.fileBusinessLicense)) {
        this.businessLicensePreviewUrls = this.pendingValue.fileBusinessLicense;
      }
    }
  }

  getBrandDetail(): void {
    if (!this.brandId) return;
    console.log('Fetching brand detail for ID:', this.brandId);
    this.isLoading = true;
    this.brandService
      .getBrandAll(this.brandId)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (brand: any) => {
          console.log('Brand detail response:', brand);
          const brandData = brand.data && brand.data.Brand ? brand.data.Brand : brand;
          console.log('brandData', brandData);
          console.log('Logo from API:', brandData.logo);

          const patchValue = {
            id: brandData.id || null,
            name: brandData.name || '',
            taxId: brandData.taxId || '',
            notes: brandData.notes || '',
            subdomain: brandData.subdomain || '',
            website: brandData.website || '',
            address: brandData.address || '',
            email: brandData.email || '',
            recipient: brandData.recipient || null,
            representative: brandData.representative || null,
            operatingHours: brandData.operatingHours || null,
            lastEdited: brandData.lastEdited || new Date().toLocaleString(),
            editedBy: brandData.editedBy || 'Unknown',
            logo: brandData.logo || null,
            active: brandData.active !== undefined ? brandData.active : false,
            isWholesale: brandData.isWholesale !== undefined ? brandData.isWholesale : false,
            fileBusinessLicense: Array.isArray(brandData.fileBusinessLicense) ? brandData.fileBusinessLicense : [],
            parent: brandData.parent || null,
            businessTypes: Array.isArray(brandData.businessTypes) ? brandData.businessTypes : [],
            returnPolicy: brandData.returnPolicy || '',
            shippingPolicy: brandData.shippingPolicy || '',
            province: brandData.province || null,
            district: brandData.district || null,
            ward: brandData.ward || null,
            startTime: null,
            endTime: null,
          };

          if (brandData.startTime) {
            const [hours, minutes, seconds] = brandData.startTime.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, seconds || 0, 0);
            patchValue.startTime = date;
          }

          if (brandData.endTime) {
            const [hours, minutes, seconds] = brandData.endTime.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, seconds || 0, 0);
            patchValue.endTime = date;
          }

          this.formGroup.patchValue(patchValue);

          if (brandData.logo && typeof brandData.logo === 'string' && brandData.logo.trim() !== '') {
            this.logoPreview = brandData.logo;
            console.log('Assigned logoPreview:', this.logoPreview);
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

          if (Array.isArray(brandData.fileBusinessLicense)) {
            this.businessLicensePreviewUrls = brandData.fileBusinessLicense;
            this.businessLicensePreviewUrls.forEach(url => {
              const img = new Image();
              img.src = url;
              img.onload = () => console.log('Business license image loaded successfully:', url);
              img.onerror = () => {
                console.error('Failed to load business license image:', url);
                this.message.error(this.transloco.translate('brand.business_license_load_failed'));
                this.businessLicensePreviewUrls = this.businessLicensePreviewUrls.filter(u => u !== url);
                this.formGroup.patchValue({ fileBusinessLicense: [...this.businessLicensePreviewUrls] });
              };
            });
          } else {
            this.businessLicensePreviewUrls = [];
            this.formGroup.patchValue({ fileBusinessLicense: [] });
          }

          if (brandData.province) {
            this.selectedProvince = brandData.province;
            this.addressService.getDistricts(brandData.province).subscribe({
              next: (data) => {
                this.districts = data;
                if (brandData.district) {
                  this.selectedDistrict = brandData.district;
                  this.addressService.getWards(brandData.district).subscribe({
                    next: (wards) => {
                      this.wards = wards;
                    },
                  });
                }
              },
            });
          }
        },
        error: (error) => {
          console.error('Error fetching brand detail:', error);
          this.message.error(
            this.transloco.translate('errors.fetch_failed', { message: error.message })
          );
          this.logoPreview = null;
          this.formGroup.patchValue({ logo: null });
          this.businessLicensePreviewUrls = [];
          this.formGroup.patchValue({ fileBusinessLicense: [] });
        },
      });
  }

  loadBranches(): void {
    const request = {
      search_text: '',
      type: '',
      channels: [],
    };

    this.brandService.getBrands(request).subscribe({
      next: (res) => {
        const brands: any[] = res.data && res.data.Brands ? res.data.Brands : [];
        this.branchList = brands.map((brand) => ({
          id: brand.id,
          name: brand.name,
        }));
        const parentControl = this.formGroup.get('parent');
        if (this.branchList.length > 0 && (!parentControl || !parentControl.value)) {
          this.formGroup.patchValue({ parent: this.branchList[0].id });
        } else if (!this.branchList.length) {
          this.formGroup.patchValue({ parent: null });
          this.message.warning(this.transloco.translate('brand.no_branches_available'));
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('errors.branch_load_failed'));
        this.formGroup.patchValue({ parent: null });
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

  loadProvinces(): void {
    this.addressService.getProvinces().subscribe({
      next: (data) => {
        this.provinces = data;
      },
      error: (error) => {
        console.error('Error loading provinces:', error);
        this.message.error(this.transloco.translate('errors.address_load_failed'));
      },
    });
  }

  onProvinceChange(provinceCode: string): void {
    this.selectedProvince = provinceCode;
    this.districts = [];
    this.wards = [];
    this.formGroup.patchValue({ district: null, ward: null });
    if (provinceCode) {
      this.addressService.getDistricts(provinceCode).subscribe({
        next: (data) => {
          this.districts = data;
        },
        error: (error) => {
          console.error('Error loading districts:', error);
          this.message.error(this.transloco.translate('errors.address_load_failed'));
        },
      });
    }
  }

  onDistrictChange(districtCode: string): void {
    this.selectedDistrict = districtCode;
    this.wards = [];
    this.formGroup.patchValue({ ward: null });
    if (districtCode) {
      this.addressService.getWards(districtCode).subscribe({
        next: (data) => {
          this.wards = data;
        },
        error: (error) => {
          console.error('Error loading wards:', error);
          this.message.error(this.transloco.translate('errors.address_load_failed'));
        },
      });
    }
  }

  openAddressSelector() {
    this.isAddressModalVisible = true;
    if (!this.provinces.length) {
      this.loadProvinces();
    }
  }

  handleAddressModalCancel() {
    this.isAddressModalVisible = false;
    this.formGroup.patchValue({ province: null, district: null, ward: null });
    this.districts = [];
    this.wards = [];
    this.selectedProvince = null;
    this.selectedDistrict = null;
  }

  handleAddressModalOk() {
    const { province: provinceCode, district: districtCode, ward: wardCode } = this.formGroup.value;

    if (!provinceCode || !districtCode || !wardCode) {
      this.message.error(this.transloco.translate('brand.address_incomplete'));
      return;
    }

    const province = this.provinces.find(p => p.code === provinceCode);
    const district = this.districts.find(d => d.code === districtCode);
    const ward = this.wards.find(w => w.code === wardCode);

    if (province && district && ward) {
      this.formGroup.patchValue({
        address: `${ward.name}, ${district.name}, ${province.name}`,
      });
      this.isAddressModalVisible = false;
    } else {
      this.message.error(this.transloco.translate('brand.address_invalid'));
    }
  }

  beforeUploadLogo = (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      this.message.warning(this.transloco.translate('only_allow_upload_image'));
      return false;
    }

    this.fileService.upload(file).subscribe({
      next: (res) => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const uploadedFiles = res.data && res.data['uploadFiles'] ? res.data['uploadFiles'] : [];
          if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
            const uploadedUrl = uploadedFiles[0]['urlPath'];
            if (uploadedUrl) {
              this.formGroup.patchValue({ logo: uploadedUrl });
              this.logoPreview = uploadedUrl;
              this.message.success(this.transloco.translate('brand.logo_uploaded'));
            }
          } else {
            this.message.error(this.transloco.translate('brand.logo_upload_failed'));
          }
        } else if (res && res.error && res.msg) {
          this.message.error(this.transloco.translate('brand.logo_upload_failed'));
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('brand.logo_upload_failed'));
      },
    });

    return false;
  };

  beforeUploadBusinessLicense = (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      this.message.warning(this.transloco.translate('only_allow_upload_image'));
      return false;
    }

    this.fileService.upload(file).subscribe({
      next: (res) => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const uploadedFiles = res.data && res.data['uploadFiles'] ? res.data['uploadFiles'] : [];
          if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
            const uploadedUrl = uploadedFiles[0]['urlPath'];
            if (uploadedUrl) {
              const currentLicenses = this.formGroup.get('fileBusinessLicense').value || [];
              this.formGroup.patchValue({ fileBusinessLicense: [...currentLicenses, uploadedUrl] });
              this.businessLicensePreviewUrls = [...this.businessLicensePreviewUrls, uploadedUrl];
              this.message.success(this.transloco.translate('brand.business_license_uploaded'));
            }
          } else {
            this.message.error(this.transloco.translate('brand.business_license_upload_failed'));
          }
        } else if (res && res.error && res.msg) {
          this.message.error(this.transloco.translate('brand.business_license_upload_failed'));
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('brand.business_license_upload_failed'));
      },
    });

    return false;
  };

  removeLogo(event: MouseEvent): void {
    event.stopPropagation();
    this.logoPreview = null;
    this.formGroup.patchValue({ logo: null });
  }

  openLogoPreview(): void {
    if (this.logoPreview) {
      this.previewVisible = true;
    }
  }

  removeBusinessLicensePreview(index: number, event: Event): void {
    event.stopPropagation();
    this.businessLicensePreviewUrls.splice(index, 1);
    this.formGroup.patchValue({ fileBusinessLicense: [...this.businessLicensePreviewUrls] });
  }

  openBusinessLicensePreview(index: number): void {
    if (this.businessLicensePreviewUrls[index]) {
      this.selectedBusinessLicensePreview = this.businessLicensePreviewUrls[index];
      this.businessLicensePreviewVisible = true;
    }
  }

  formatTime(date: Date | null): string | null {
    if (!date || isNaN(date.getTime())) return null;
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  }

  onSave(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.message.error(this.transloco.translate('brand.form_invalid'));
      return;
    }

    const {
      id,
      name,
      taxId,
      notes,
      subdomain,
      website,
      address,
      email,
      recipient,
      representative,
      operatingHours,
      isWholesale,
      parent,
      businessTypes,
      startTime,
      endTime,
      returnPolicy,
      shippingPolicy,
      active,
      fileBusinessLicense,
    } = this.formGroup.getRawValue();

    const brand: any = {
      name,
      taxId,
      notes,
      subdomain,
      website,
      address,
      email,
      recipient,
      representative: representative && representative !== '' ? representative : null,
      operatingHours,
      active,
      isWholesale,
      logo: this.logoPreview,
      parent: parent && parent !== '' ? parent : null,
      businessTypes,
      startTime: this.formatTime(startTime),
      endTime: this.formatTime(endTime),
      returnPolicy,
      shippingPolicy,
      fileBusinessLicense: Array.isArray(fileBusinessLicense) ? fileBusinessLicense : [],
    };

    console.log('Saving brand:', brand);
    console.log('Logo preview:', this.logoPreview);
    console.log('Business license preview URLs:', this.businessLicensePreviewUrls);

    this.isLoading = true;
    const operation = id
      ? this.brandService.updateBrand(id, brand)
      : this.brandService.createBrand(brand);

    operation
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res: any) => {
          const brandId = id || (res && res.data && res.data.newBrand && res.data.newBrand.id);
          if (brandId) {
            this.message.success(
              this.transloco.translate(id ? 'brand.updated' : 'brand.created')
            );
            this.router.navigateByUrl('/brand');
          } else {
            this.message.error(this.transloco.translate('errors.unexpected_response'));
          }
        },
        error: (error) => {
          console.error('Save error:', error);
          this.message.error(
            this.transloco.translate('errors.save_failed', { message: error.message })
          );
        },
      });
  }

  onDelete(): void {
    if (!this.id.value) return;

    this.isLoading = true;
    this.brandService
      .deleteBrand(this.id.value)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.message.success(this.transloco.translate('brand.deleted'));
          this.router.navigateByUrl('/brand');
        },
        error: (error) => {
          console.error('Delete error:', error);
          this.message.error(
            this.transloco.translate('errors.delete_failed', { message: error.message })
          );
        },
      });
  }

  disabledHours(): number[] {
    return [];
  }

  disabledMinutes(): number[] {
    return [];
  }
}