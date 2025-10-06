import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteService } from '@bo/core/services/data';
import { AddressService } from '@bo/core/services/data/address.service';
import { WarehouseService } from '@bo/core/services/data/warehouse.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { finalize } from 'rxjs/operators';

interface Warehouse {
  id: string;
  site_id: string;
  code: string;
  name: string;
  location: string;
  priority: number | null;
  directSale: boolean;
  province?: string;
  district?: string;
  ward?: string;
}

@Component({
  selector: 'be-warehouse-create',
  templateUrl: './warehouse-create.component.html',
  styleUrls: ['./warehouse-create.component.scss'],
})
export class WarehouseCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<Warehouse>;
  isAddressLoading = false;
  formGroup: FormGroup;
  branchList: { id: string; name: string }[] = [];
  warehouseList: { id: string; name: string }[] = [];
  isAddressModalVisible = false;
  provinces: { code: string; name: string }[] = [];
  districts: { code: string; name: string }[] = [];
  wards: { code: string; name: string }[] = [];
  selectedProvince: string | null = null;
  selectedDistrict: string | null = null;

  // Form control getters
  get site_id(): FormControl {
    return this.formGroup.get('site_id') as FormControl;
  }
  get code(): FormControl {
    return this.formGroup.get('code') as FormControl;
  }

  get name(): FormControl {
    return this.formGroup.get('name') as FormControl;
  }
  get location(): FormControl {
    return this.formGroup.get('location') as FormControl;
  }
  get priority(): FormControl {
    return this.formGroup.get('priority') as FormControl;
  }
  // get directSale(): FormControl { return this.formGroup.get('directSale') as FormControl; }
  get province(): FormControl {
    return this.formGroup.get('province') as FormControl;
  }
  get district(): FormControl {
    return this.formGroup.get('district') as FormControl;
  }
  get ward(): FormControl {
    return this.formGroup.get('ward') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private warehouseService: WarehouseService,
    private siteService: SiteService,
    private addressService: AddressService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      site_id: [null, [Validators.required, this.uuidValidator()]],
      code: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(3)]],
      location: [''],
      priority: [1, [Validators.min(1)]],
      directSale: [false],
      province: [null],
      district: [null],
      ward: [null],
    });
  }

  uuidValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!value) return null;
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      return uuidPattern.test(value) ? null : { invalidUuid: true };
    };
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.getWarehouseDetail(id);
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });
    this.loadBranches();
    this.loadWarehouses();
    this.loadProvinces();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('pendingValue' in changes && this.pendingValue) {
      this.patchPendingValue();
    }
  }

  patchPendingValue(): void {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id || null,
        site_id: this.pendingValue.site_id || null,
        code: this.pendingValue.code || '',
        name: this.pendingValue.name || '',
        location: this.pendingValue.location || '',
        priority: this.pendingValue.priority || 1,
        // directSale: this.pendingValue.directSale !== undefined ? this.pendingValue.directSale : false,
        province: this.pendingValue.province || null,
        district: this.pendingValue.district || null,
        ward: this.pendingValue.ward || null,
      });
      if (this.pendingValue.province) {
        this.selectedProvince = this.pendingValue.province;
        this.addressService.getDistricts(this.pendingValue.province).subscribe({
          next: data => {
            this.districts = data;
            if (this.pendingValue.district) {
              this.selectedDistrict = this.pendingValue.district;
              this.addressService
                .getWards(this.pendingValue.district)
                .subscribe({
                  next: wards => {
                    this.wards = wards;
                    this.cdr.detectChanges();
                  },
                });
            }
          },
        });
      }
      this.cdr.detectChanges();
    }
  }

  getWarehouseDetail(id: string): void {
    this.isLoading = true;
    this.formGroup.disable();
    this.warehouseService
      .getWarehouseDetail<Warehouse>(id)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.formGroup.enable();
        }),
      )
      .subscribe({
        next: res => {
          console.log('res', res);
          if (res && res.data) {
            const warehouse = res.data.warehouses;
            console.log('warehouse', warehouse);
            this.formGroup.patchValue({
              id: warehouse.id || null,
              site_id: warehouse.created_at_site_id || null,
              code: warehouse.code || '',
              name: warehouse.name || '',
              location: warehouse.location || '',
              priority: warehouse.priority || 1,
              // directSale: warehouse.directSale !== undefined ? warehouse.directSale : false,
              province: warehouse.province || null,
              district: warehouse.district || null,

              ward: warehouse.ward || null,
            });
            // Load address dropdowns
            if (warehouse.province) {
              this.selectedProvince = warehouse.province;
              this.addressService.getDistricts(warehouse.province).subscribe({
                next: data => {
                  this.districts = data;
                  if (warehouse.district) {
                    this.selectedDistrict = warehouse.district;
                    this.addressService.getWards(warehouse.district).subscribe({
                      next: wards => {
                        this.wards = wards;
                        this.cdr.detectChanges();
                      },
                    });
                  }
                },
              });
            }
            this.cdr.detectChanges();
          } else {
            this.message.error(this.transloco.translate('errors.fetch_failed'));
          }
        },
        error: err => {
          console.error('API Error:', err);
          const errorMessage =
            err.error && err.error.message
              ? err.error.message
              : this.transloco.translate('errors.fetch_failed');
          this.message.error(errorMessage);
        },
      });
  }

  loadBranches(): void {
    const request = { search_text: '', type: '', channels: [] };
    this.isLoading = true;
    this.siteService
      .getAllSite(request)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: res => {
          const sites: any[] = res.data && res.data.Sites ? res.data.Sites : [];
          this.branchList = sites.map(site => ({
            id: site.id,
            name: site.name,
          }));
          if (this.branchList.length > 0 && !this.site_id.value) {
            this.formGroup.patchValue({ site_id: this.branchList[0].id });
          } else if (!this.branchList.length) {
            this.formGroup.patchValue({ site_id: null });
            this.message.warning(
              this.transloco.translate('site.no_branches_available'),
            );
          }
        },
        error: err => {
          console.error('Branch Load Error:', err);
          const errorMessage =
            err.error && err.error.message
              ? err.error.message
              : this.transloco.translate('errors.branch_load_failed');
          this.message.error(errorMessage);
          this.formGroup.patchValue({ site_id: null });
        },
      });
  }

  loadWarehouses(): void {
    const request = { search: '', page: 1, limit: 1000 };
    this.isLoading = true;
    this.warehouseService
      .getAllWarehouse(request)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: res => {
          const warehouses: any[] =
            res.data && res.data.TableSections ? res.data.TableSections : [];
          this.warehouseList = warehouses.map(warehouse => ({
            id: warehouse.id,
            name:
              warehouse.name || warehouse.warehouseName || 'Unnamed Warehouse',
          }));
        },
        error: err => {
          console.error('Warehouse Load Error:', err);
          const errorMessage =
            err.error && err.error.message
              ? err.error.message
              : this.transloco.translate('errors.warehouse_load_failed');
          this.message.error(errorMessage);
          this.warehouseList = [];
        },
      });
  }

  loadProvinces(): void {
    this.isAddressLoading = true;
    this.addressService
      .getProvinces()
      .pipe(finalize(() => (this.isAddressLoading = false)))
      .subscribe({
        next: data => {
          this.provinces = data;
        },
        error: err => {
          console.error('Province Load Error:', err);
          const errorMessage =
            err.error && err.error.message
              ? err.error.message
              : this.transloco.translate('errors.address_load_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onProvinceChange(provinceCode: string): void {
    this.selectedProvince = provinceCode;
    this.districts = [];
    this.wards = [];
    this.formGroup.patchValue({ district: null, ward: null });
    if (provinceCode) {
      this.isAddressLoading = true;
      this.addressService
        .getDistricts(provinceCode)
        .pipe(finalize(() => (this.isAddressLoading = false)))
        .subscribe({
          next: data => {
            this.districts = data;
          },
          error: err => {
            console.error('District Load Error:', err);
            const errorMessage =
              err.error && err.error.message
                ? err.error.message
                : this.transloco.translate('errors.address_load_failed');
            this.message.error(errorMessage);
          },
        });
    }
  }

  onDistrictChange(districtCode: string): void {
    this.selectedDistrict = districtCode;
    this.wards = [];
    this.formGroup.patchValue({ ward: null });
    if (districtCode) {
      this.isAddressLoading = true;
      this.addressService
        .getWards(districtCode)
        .pipe(finalize(() => (this.isAddressLoading = false)))
        .subscribe({
          next: data => {
            this.wards = data;
          },
          error: err => {
            console.error('Ward Load Error:', err);
            const errorMessage =
              err.error && err.error.message
                ? err.error.message
                : this.transloco.translate('errors.address_load_failed');
            this.message.error(errorMessage);
          },
        });
    }
  }

  openAddressSelector(): void {
    this.isAddressModalVisible = true;
    if (!this.provinces.length) {
      this.loadProvinces();
    }
    const { province, district } = this.formGroup.value;
    if (province) {
      this.selectedProvince = province;
      this.isAddressLoading = true;
      this.addressService
        .getDistricts(province)
        .pipe(finalize(() => (this.isAddressLoading = false)))
        .subscribe({
          next: data => {
            this.districts = data;
            if (district) {
              this.selectedDistrict = district;
              this.addressService.getWards(district).subscribe({
                next: data => {
                  this.wards = data;
                  this.cdr.detectChanges();
                },
              });
            }
          },
        });
    }
  }

  handleAddressModalCancel(): void {
    this.isAddressModalVisible = false;
    this.formGroup.patchValue({ province: null, district: null, ward: null });
    this.districts = [];
    this.wards = [];
    this.selectedProvince = null;
    this.selectedDistrict = null;
  }

  handleAddressModalOk(): void {
    const {
      province: provinceCode,
      district: districtCode,
      ward: wardCode,
    } = this.formGroup.value;
    if (!provinceCode || !districtCode || !wardCode) {
      this.message.error(
        this.transloco.translate('warehouse.address_incomplete'),
      );
      return;
    }
    const province = this.provinces.find(p => p.code === provinceCode);
    const district = this.districts.find(d => d.code === districtCode);
    const ward = this.wards.find(w => w.code === wardCode);
    if (province && district && ward) {
      this.formGroup.patchValue({
        location: `${ward.name}, ${district.name}, ${province.name}`,
      });
      this.isAddressModalVisible = false;
    } else {
      this.message.error(this.transloco.translate('warehouse.address_invalid'));
    }
  }

  onSave(): void {
    if (this.formGroup.invalid) {
      Object.values(this.formGroup.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      // this.message.error(this.transloco.translate('warehouse.form_invalid'));
      return;
    }

    const {
      id,
      site_id,
      code,
      name,
      location,
      priority,
    } = this.formGroup.getRawValue();
    const payload: { name: string; [key: string]: any } = {
      code,
      name,
      location,
      priority,
      site_id,
    };

    this.isLoading = true;
    const operation = id
      ? this.warehouseService.updatewarehouse(id, payload)
      : this.warehouseService.createwarehouse(payload);

    operation.pipe(finalize(() => (this.isLoading = false))).subscribe({
      next: () => {
        this.message.success(
          this.transloco.translate(
            id ? 'warehouse.updated' : 'warehouse.created',
          ),
        );
        this.router.navigateByUrl('/warehouse/list');
      },
      error: err => {
        console.error('Save Error:', err);
        const errorMessage =
          err.error && err.error.message
            ? err.error.message
            : this.transloco.translate('errors.save_failed');
        this.message.error(errorMessage);
      },
    });
  }

  onDelete(): void {
    const idControl = this.formGroup.get('id');
    if (!idControl || !idControl.value) return;

    this.isLoading = true;
    this.warehouseService
      .removeWarehouse(idControl.value)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.message.success(this.transloco.translate('warehouse.deleted'));
          this.router.navigateByUrl('/warehouse/list');
        },
        error: err => {
          console.error('Delete Error:', err);
          const errorMessage =
            err.error && err.error.message
              ? err.error.message
              : this.transloco.translate('errors.delete_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onCancel(): void {
    if (this.formGroup.dirty) {
      this.modal.confirm({
        nzTitle: this.transloco.translate('confirm.cancel.title'),
        nzContent: this.transloco.translate('confirm.cancel.content'),
        nzOnOk: () => this.router.navigateByUrl('/warehouse/list'),
      });
    } else {
      this.router.navigateByUrl('/warehouse/list');
    }
  }
}
