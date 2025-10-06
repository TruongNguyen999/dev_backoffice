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
import { SitesService } from '@bo/location-maps/services/sites.service';
import { NzModalService } from 'ng-zorro-antd';

interface Sites {
  name: string;
  address: string;
  businessName: string;
  brandName: string;
  phone: string;
  subDomain: string;
  representative: string;
  status: string;
}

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
  selector: 'be-site-create',
  templateUrl: './site-create.component.html',
  styleUrls: ['./site-create.component.scss'],
})
export class SiteCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<any>;
  @Input() brandId?: string;
  @Input() siteGroupId?: string;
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
  siteGroups: any[] = [];
  isPolicyDrawerVisible = false;
  policyForm: FormGroup;
  isAllSitesSelected = false;
  uploadedFiles: UploadedFile[] = [];
  // policies property is managed by getter and setter below

  // filter child site
  rows: Sites[] = [];
  searchKeyword = '';
  searchSiteQuery: string = '';
  selectedSiteStatus: boolean | null = null;

  // Các biến để phân trang
  pageSize = 10;
  pageIndex = 1;
  total = 0;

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

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadChildSites();
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadChildSites();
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

  loadChildSites(): void {
    if (this.brandId) {
      this.isLoading = true;
      const body = {
        limit: this.pageSize,
        page: this.pageIndex,
        search: this.searchKeyword.trim(),
        parentSiteId: this.brandId || null,
        onlyGetChildSite: this.brandId ? true : false,
      };
      this.siteService.getAllSite(body, true).subscribe({
        next: async res => {
          const methods = res.data.Sites || [];
          const meta = res.data.meta || { total: 0, page: this.pageIndex };
          // console.log('----------------------------- Loaded sites:', methods);
          // Xử lý lấy thông tin site cho mỗi phương thức
          const mappedRows = await Promise.all(
            methods.map(async (item: any) => {
              return {
                id: item.id,
                name: item.name,
                address: item.address,
                businessName: item.businessName,
                brandName: item.brandName,
                phone: item.contact_phone,
                subDomain: item.subdomain,
                representative: item.representative_name,
                status: item.active === true ? 'active' : 'inactive',
                active: item.active,
                site_group_name: item.groups ? item.groups.name : ""
              };
            }),
          );

          this.rows = mappedRows;
          this.total = meta.total;
          this.pageIndex = meta.page;
          this.isLoading = false;
        },
      });
    }
  }

  formatStatus(status: string): string {
    return status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động';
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
    private fileService: FileService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private siteService: SiteService,
    private sitesService: SitesService,
    private modal: NzModalService,
    private utils: UtilsService,
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      name: [null, Validators.required],
      code: [null, [Validators.required]],
      phone: [null, [Validators.required]],
      taxNumber: [null],
      notes: [null],
      subdomain: [null, [Validators.required]],
      website: [null],
      address: [null, [Validators.required]],
      email: [null],
      representative: [null, [Validators.required]],
      parentSiteId: [null],
      siteGroupIdForm: [null, [Validators.required]],
      logo: [null],
      active: [null, [Validators.required]],
      businessType: [null, [Validators.required]],
      startTime: [null],
      endTime: [null],
    });

    this.initPolicyForm();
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
  get siteGroupIdForm(): FormControl { return this.formGroup.get('siteGroupIdForm') as FormControl; }
  get parentSiteId(): FormControl { return this.formGroup.get('parentSiteId') as FormControl; }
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
        this.getSiteDetail();
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });

    this.loadEmployees();
    this.loadSiteGroups();
    // this.loadSites();
    this.loadChildSites();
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

  getSiteDetail(): void {
    if (!this.brandId) return;
    this.isLoading = true;
    this.siteService
      .getSiteDetail(this.brandId)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (brand: any) => {
          const brandData = brand.data && brand.data.Site ? brand.data.Site : brand;

          // First set site group id and load sites
          if (brandData.site_group_id) {
            this.siteGroupIdForm.setValue(brandData.site_group_id);
            // Load sites for this site group
            this.siteGroupId = brandData.site_group_id;
            this.loadSites();
          }

          // Set parent site if available
          if (brandData.parent_id) {
            this.parentSiteId.setValue(brandData.parent_id);
          }

          const patchValue = {
            id: brandData.id || null,
            name: brandData.name || '',
            code: brandData.code || '',
            parent_id: brandData.parent_id || '',
            site_group_id: brandData.site_group_id || '',
            phone: brandData.contact_phone || '',
            taxNumber: brandData.tax_number || '',
            notes: brandData.notes || '',
            subdomain: brandData.subdomain || '',
            website: brandData.website || '',
            address: brandData.address || '',
            email: brandData.contact_email || '',
            representative: brandData.representative || null,
            logo: brandData.logo || null,
            active: (brandData.active !== undefined ? brandData.active : false).toString(),
            businessType: brandData.business_type,
            startTime: null,
            endTime: null,
          };

          if (brandData.startTime) {
            const [hours, minutes, seconds] = brandData.startTime.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, seconds || 0, 0);
            patchValue.startTime = date;
          }

          // console.log("-------------------- brandData:", brandData);
          if (brandData.endTime) {
            const [hours, minutes, seconds] = brandData.endTime.split(':').map(Number);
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

          if (brand.data.sitePolicies) {
            this.policies = brand.data.sitePolicies.map(policy => {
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

  removeLogo(event: MouseEvent): void {
    event.stopPropagation();
    this.logoPreview = null;
    this.formGroup.patchValue({ logo: null });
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
      code,
      phone,
      taxNumber,
      notes,
      subdomain,
      website,
      address,
      email,
      representative,
      businessType,
      startTime,
      endTime,
      active,
    } = this.formGroup.getRawValue();

    // Transform policies to proper format before sending
    // console.log("----------------- this.allPolicies:", this.allPolicies);
    const transformedPolicies = this.allPolicies.map(policy => ({
      id: policy.id,
      name: policy.name,
      created_date: policy.createdDate,
      active: policy.status,
      policies: policy.files.map(file => file.urlPath),
      available_at_sites: policy.sites
    }));

    const site: any = {
      name,
      code,
      contact_phone: phone,
      tax_number: taxNumber,
      notes,
      subdomain,
      website,
      address,
      contact_email: email,
      representative: representative,
      active: active === 'true' || active === true,
      parent_id: this.parentSiteId.value,
      logo: this.logoPreview,
      business_type: businessType,
      startTime: this.formatTime(startTime),
      endTime: this.formatTime(endTime),
      site_group_id: this.siteGroupIdForm.value,
      policies: transformedPolicies
    };

    this.isLoading = true;
    const operation = id
      ? this.siteService.updateSite(id, site)
      : this.siteService.createSite(site);

    operation.pipe(finalize(() => (this.isLoading = false))).subscribe({
      next: (res: any) => {
        if (res.error == 0) {
          this.message.success(
            this.transloco.translate(id ? 'site.updated' : 'site.created'),
          );
          this.router.navigateByUrl('/cpt-structure/list');
        } else {
            this.message.error((res && res.msg) || this.transloco.translate('errors.unexpected_response'));
        }
      },
      error: error => {
        console.error('Save error:', error);
        this.message.error(
          this.transloco.translate('errors.save_failed', {
            message: error.message,
          }),
        );
      },
    });
  }

  private initPolicyForm(): void {
    this.policyForm = this.fb.group({
      name: ['', Validators.required],
      createdDate: [null, Validators.required],
      status: [true, Validators.required],
      sites: [[]],
      files: [[]],
      index: [null]
    });
  }

  showPolicyDrawer(): void {
    this.isPolicyDrawerVisible = true;
  }

  closePolicyDrawer(): void {
    this.isPolicyDrawerVisible = false;
    this.policyForm.reset();
  }

  beforeUploadPolicy = (file: File): boolean => {
    const isValidType = file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (!isValidType) {
      this.message.error('Chỉ chấp nhận file PDF, DOC, DOCX');
      return false;
    }

    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      this.message.error('File phải nhỏ hơn 10MB!');
      return false;
    }

    // Handle file upload
    this.fileService.upload(file).subscribe({
      next: (res) => {
        if (res.error === 0 && res.data.uploadFiles[0]) {
          const fileData = res.data.uploadFiles[0];
          this.uploadedFiles.push(fileData);
          this.message.success('Tải lên thành công');
        } else {
          this.message.error('Tải lên thất bại');
        }
      },
      error: (error) => {
        this.message.error('Tải lên thất bại');
      }
    });

    return false;
  }

  removeFile(index: number): void {
    this.uploadedFiles.splice(index, 1);
  }

  loadSites() {
    // Load parent sites using getOptions from SitesService
    this.sitesService.getOptions().subscribe({
      next: (res: any) => {
        this.sites = res.data || res || [];

        // Loại bỏ chính site hiện tại khỏi danh sách chi nhánh cha khi đang sửa
        if (this.isEditMode && this.brandId) {
          this.sites = this.sites.filter(site => site.id !== this.brandId);
        }

        // Filter by site group if specified
        if (this.siteGroupId) {
          this.sites = this.sites.filter(site => site.site_group_id === this.siteGroupId);
        }

        // Giữ nguyên parent site đã chọn nếu vẫn còn trong danh sách
        const currentParentId = this.parentSiteId.value;
        if (currentParentId && this.sites.some(site => site.id === currentParentId)) {
          this.parentSiteId.setValue(currentParentId);
        } else if (currentParentId && !this.sites.some(site => site.id === currentParentId)) {
          // Nếu parent site không còn trong danh sách, reset về null
          this.parentSiteId.setValue(null);
        }
      },
      error: (error) => {
        console.error('Error loading parent sites:', error);
        this.message.error(this.transloco.translate('errors.fetch_failed', { message: error.message || 'Unknown error' }));
        this.sites = [];
      }
    });
  }

  onSiteGroupChange(): void {
    this.siteGroupId = this.siteGroupIdForm.value;
    this.loadSites();
  }

  loadSiteGroups() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    const body = {
      limit: 50000, // hoặc tuỳ theo nhu cầu
      page: 1,
      company_id: currentUser.company_id
    };
    this.siteGroupService.getAll(body, body).subscribe(res => {
      this.siteGroups = res.rows || [];
    });
  }

  toggleSelectAllSites(): void {
    this.isAllSitesSelected = !this.isAllSitesSelected;
    this.sites = this.sites.map(site => ({
      ...site,
      checked: this.isAllSitesSelected
    }));

    // Update form control value
    const selectedSiteIds = this.isAllSitesSelected
      ? this.sites.map(site => site.id)
      : [];
    this.policyForm.get('sites').setValue(selectedSiteIds);
  }

  policyIndex: number = 0;
  savePolicy(): void {
    if (this.policyForm.valid) {
      const formValue = this.policyForm.getRawValue();
      const selectedSites = this.sites
        .filter(site => site.checked)
        .map(site => site.id);

      const newPolicy: Policy = {
        name: formValue.name,
        createdDate: formValue.createdDate,
        status: formValue.status,
        files: this.uploadedFiles,
        sites: selectedSites
      };

      // console.log("-------------------------- newPolicy:", newPolicy);
      // console.log("-------------------------- formValue:", formValue);

      // Get current policies array
      let updatedPolicies = [...this.allPolicies];

      // Get index from form
      const editIndex = formValue.index;

      if (editIndex !== null && editIndex !== undefined) {
        // Update existing policy
        updatedPolicies[editIndex] = newPolicy;
      } else {
        // Add new policy
        updatedPolicies.push(newPolicy);
        this.policyIndex = updatedPolicies.length; // Update index for next new policy
      }

      // Update policies
      this.policies = updatedPolicies;

      this.message.success('Lưu chính sách thành công');
      this.closePolicyDrawer();
      this.resetPolicyForm();
    }
  }

  editPolicy(policy: Policy, index: number): void {
    this.policyForm.patchValue({
      name: policy.name,
      createdDate: policy.createdDate,
      status: policy.status,
      index: index // Add index to form
    });

    // Update files
    this.uploadedFiles = [...policy.files];

    // Update site selections
    this.sites = this.sites.map(site => ({
      ...site,
      checked: policy.sites.includes(site.id)
    }));

    this.showPolicyDrawer();
  }

  deletePolicy(policy: Policy): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa chính sách "${policy.name}"?`,
      nzOkText: 'Xóa',
      nzOkType: 'primary',
      // nzOkDanger: true,
      nzOnOk: () => {
        this.policies = this.policies.filter(p => p.id !== policy.id);
        this.message.success('Xóa chính sách thành công');
      },
      nzCancelText: 'Hủy'
    });
  }

  private resetPolicyForm(): void {
    this.policyForm.reset({
      status: true,
      index: null // Reset index when closing form
    });
    this.uploadedFiles = [];
    this.sites = this.sites.map(site => ({
      ...site,
      checked: false
    }));
  }

  delete(): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: `Bạn có chắc chắn muốn xóa chi nhánh?`,
      nzOkText: 'Xóa',
      nzOkType: 'primary',
      nzOnOk: () => {
        this.siteService.removeSite(this.brandId!).subscribe({
          next: (res) => {
            if (res.error == 0) {
              this.message.success('Xóa chi nhánh thành công');
              this.router.navigateByUrl('/cpt-structure/list');
            } else {
              this.message.error(res.msg || 'Xóa chi nhánh thất bại');
            }
          },
          error: () => {
            this.message.error('Xóa chi nhánh thất bại');
          }
        });
      },
      nzCancelText: 'Hủy'
    });
  }
}