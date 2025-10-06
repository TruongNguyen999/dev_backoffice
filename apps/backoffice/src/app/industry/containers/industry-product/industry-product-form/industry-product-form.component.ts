import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderService } from '@bo/core/services/header.service';
import { IRowData } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd';
import { IndustryService, ProductService } from '@bo/core/services/data';
import { catchError, finalize, map } from 'rxjs/operators';
import { generatePushId } from '@bo/core/utils';
import { FileService } from '@bo/core/services/data/file.service';
import { AppContext } from '@bo/core/services/app-context.service';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { UploadFile } from 'ng-zorro-antd/upload';
import { throwError } from 'rxjs';
import { IndustryProductGroupStatus } from '@bepos/models-v1';

@Component({
  selector: 'be-industry-product-form',
  templateUrl: './industry-product-form.component.html',
  styleUrls: ['./industry-product-form.component.scss'],
})
export class IndustryProductFormComponent implements OnInit, OnDestroy {
  isLoading = false;
  productForm: FormGroup;
  isEditMode = false;
  currentId: string | null = null;
  imagePreviews: string[] = [];
  previewVisible = false;
  previewImage: string = '';
  maxFiles = 10;

  isVisiblePrinter = false;
  currentRowPrint: IRowData = {};

  // Danh sách nhóm sản phẩm
  productGroupOptions: Array<{ key: string, code: string, name: string }> = [];

  // Danh sách đơn vị
  unitOptions: Array<{ key: string, code: string, name: string }> = [];

  // Danh sách thuế
  taxOptions: Array<{ key: string, code: string, name: string, rate: number }> = [];
  
  // Current product data
  currentProductData: any = null;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private industryService: IndustryService,
    private fileService: FileService,
    private transloco: TranslocoService,
    private appContext: AppContext,
    private modal: NzModalService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    // Check if we're in edit mode
    this.route.params.subscribe(params => {
      if (params && params.id) {
        this.isEditMode = true;
        this.currentId = params.id;
        this.header.title = 'industry_product.update';
        this.loadProductData();
      } else {
        this.isEditMode = false;
        this.currentId = null;
        this.header.title = 'industry_product.create';
      }
    });
    
    // Load options only for create mode
    // For edit mode, options will be loaded after product data is loaded
    if (!this.isEditMode) {
      this.loadProductGroupOptions();
      this.loadUnitOptions();
      this.loadTaxOptions();
    }
  }


  ngOnDestroy() {
    this.header.title = '';
  }

  onBack(): void {
    this.router.navigate(['/industry/products']);
  }

  private loadProductData(): void {
    if (!this.currentId) return;

    this.isLoading = true;
    this.industryService.getProductById(this.currentId)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response) => {
          if (response && response.error === 0 && response.data) {
            // Allow editing all items regardless of company_id
            this.currentProductData = response.data;
            this.populateForm(response.data);
            // Load options after product data is loaded
            this.loadAllOptions();
          } else {
            this.message.error('Không thể tải thông tin sản phẩm');
            this.router.navigate(['/industry/products']);
          }
        },
        error: (error) => {
          console.error('Error loading product:', error);
          this.message.error('Có lỗi xảy ra khi tải thông tin sản phẩm');
          this.router.navigate(['/industry/products']);
        }
      });
  }

  private populateForm(data: any): void {
    this.productForm.patchValue({
      sku: data.sku || '',
      name: data.name || '',
      unit_id: data.unit_id || '',
      tax_id: data.tax_id || '',
      barcode: data.barcode || '',
      group_id: data.group_id || null,
      images: data.images || []
    });

    // Set group_code based on selected group_id
    if (data.group_id) {
      const selectedGroup = this.productGroupOptions.find(group => group.key === data.group_id);
      if (selectedGroup) {
        this.productForm.patchValue({
          group_code: selectedGroup.code || ''
        });
      }
    }

    // Load image previews
    if (data.images && Array.isArray(data.images)) {
      this.imagePreviews = [...data.images];
    }
  }

  private loadAllOptions(): void {
    this.loadProductGroupOptions();
    this.loadUnitOptions();
    this.loadTaxOptions();
  }

  private loadProductGroupOptions(): void {
    this.industryService.getOptions({  
      status: IndustryProductGroupStatus.INSPECTED
    }).subscribe({
      next: (response) => {
        console.log('Product group options response:', response);
        if (response && response.error === 0 && response.data) {
          // Dữ liệu trả về nằm trong data luôn
          const options = response.data.data || response.data;
          let groupOptions = Array.isArray(options) ? options : [];

          this.productGroupOptions = groupOptions;
          console.log('Loaded product group options:', this.productGroupOptions);
        } else {
          console.error('Error loading product group options:', response);
          this.productGroupOptions = [];
        }
      },
      error: (error) => {
        console.error('Error loading product group options:', error);
        this.message.error('Không thể tải danh sách nhóm hàng');
        this.productGroupOptions = [];
      }
    });
  }

  private loadUnitOptions(): void {
    // Get company_id from current product data if available
    const companyId = this.currentProductData ? this.currentProductData.company_id : null;
    
    this.industryService.getUnitOptions({ company_id: companyId }).subscribe({
      next: (response) => {
        console.log('Unit options response:', response);
        if (response && response.error === 0 && response.data) {
          const options = response.data.data || response.data;
          let unitOptions = Array.isArray(options) ? options : [];

          this.unitOptions = unitOptions;
          console.log('Loaded unit options:', this.unitOptions);
        } else {
          console.error('Error loading unit options:', response);
          this.unitOptions = [];
        }
      },
      error: (error) => {
        console.error('Error loading unit options:', error);
        this.message.error('Không thể tải danh sách đơn vị');
        this.unitOptions = [];
      }
    });
  }

  private loadTaxOptions(): void {
    // Get company_id from current product data if available
    const companyId = this.currentProductData ? this.currentProductData.company_id : null;
    
    this.industryService.getTaxOptions({ company_id: companyId }).subscribe({
      next: (response) => {
        console.log('Tax options response:', response);
        if (response && response.error === 0 && response.data) {
          const options = response.data.data || response.data;
          let taxOptions = Array.isArray(options) ? options : [];

          this.taxOptions = taxOptions;
          console.log('Loaded tax options:', this.taxOptions);
        } else {
          console.error('Error loading tax options:', response);
          this.taxOptions = [];
        }
      },
      error: (error) => {
        // console.error('Error loading tax options:', error);
        this.message.error('Không thể tải danh sách thuế');
        this.taxOptions = [];
      }
    });
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      sku: ['', [Validators.required]],
      name: ['', [Validators.required]],
      unit_id: ['', [Validators.required]],
      tax_id: ['', [Validators.required]],
      barcode: ['', [Validators.required]],
      group_id: ['', [Validators.required]],
      group_code: [''],
      images: [[]]
    });
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isLoading = true;

      const formData = {
        sku: this.getControlValue('sku'),
        name: this.getControlValue('name'),
        unit_id: this.getControlValue('unit_id'),
        tax_id: this.getControlValue('tax_id'),
        barcode: this.getControlValue('barcode'),
        group_id: this.getControlValue('group_id'),
        images: this.getControlValue('images') || []
      };

      console.log('Form data to send:', formData);

      const apiCall = this.isEditMode
        ? this.industryService.updateProduct(this.currentId, formData)
        : this.industryService.createProduct(formData);

      apiCall
        .pipe(
          finalize(() => this.isLoading = false),
        )
        .subscribe({
          next: (response) => {
            // Kiểm tra business error ngay trong next
            if (response && response.error !== 0) {
              // Xử lý business error
              const errorMessage = response.msg || (this.isEditMode
                ? 'Có lỗi xảy ra khi cập nhật sản phẩm'
                : 'Có lỗi xảy ra khi tạo sản phẩm');
              this.message.error(errorMessage);
              return; // Dừng lại, không thực hiện success logic
            }

            // Success case
            const successMessage = this.isEditMode
              ? 'Cập nhật sản phẩm thành công!'
              : 'Tạo sản phẩm thành công!';
            this.message.success(successMessage);
            this.router.navigate(['/industry/products']);
          },
          error: (error) => {
            // Xử lý cả function và object
            let actualError;
            if (typeof error === 'function') {
              actualError = error(); // Gọi function để lấy error thực
            } else {
              actualError = error;
            }

            let errorMessage;
            if (actualError && actualError.msg) {
              errorMessage = actualError.msg;
            } else if (actualError && actualError.error && actualError.error.msg) {
              errorMessage = actualError.error.msg;
            } else {
              errorMessage = this.isEditMode
                ? 'Có lỗi xảy ra khi cập nhật sản phẩm'
                : 'Có lỗi xảy ra khi tạo sản phẩm';
            }

            this.message.error(errorMessage);
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/industry/products']);
  }

  beforeUploadImage = (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      this.message.warning(this.transloco.translate('only_allow_upload_image'));
      return false;
    }

    // Kiểm tra số lượng file tối đa
    if (this.imagePreviews.length >= this.maxFiles) {
      this.message.warning(`Chỉ được phép tải lên tối đa ${this.maxFiles} ảnh`);
      return false;
    }

    // Kiểm tra kích thước file (giới hạn 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      this.message.error('Kích thước file không được vượt quá 5MB');
      return false;
    }

    this.fileService.upload(file).subscribe({
      next: res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const uploadedFiles = res && res.data && res.data['uploadFiles']
            ? res.data['uploadFiles']
            : [];

          if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
            const uploadedUrl = uploadedFiles[0]['urlPath'];
            if (uploadedUrl) {
              const control = this.productForm.get('images');
              const currentImgs = control ? control.value : [];
              if (control) {
                control.setValue([...currentImgs, uploadedUrl]);
                this.imagePreviews.push(uploadedUrl);
              }
            }
          } else {
            this.message.error(this.transloco.translate('upload_failed'));
          }
        } else if (res && res.error && res.msg) {
          this.message.error(this.transloco.translate('upload_failed'));
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('upload_failed'));
      },
    });

    return false;
  };

  removeImage(index: number): void {
    this.imagePreviews.splice(index, 1);

    const imgsControl = this.productForm.get('images');
    if (imgsControl) {
      const currentImgs = imgsControl.value || [];
      currentImgs.splice(index, 1);
      imgsControl.setValue(currentImgs);
    }
  }

  openPreview(imgUrl: string): void {
    this.previewImage = imgUrl;
    this.previewVisible = true;
  }

  // Filter function cho nz-select search
  nzFilterOption = (input: string, option: any): boolean => {
    if (!input) return true;
    const searchText = input.toLowerCase();
    const label = option.nzLabel.toLowerCase();
    return label.includes(searchText);
  };

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });

    // Hiển thị thông báo lỗi cho các trường bắt buộc
    const errors: string[] = [];
    const skuControl = this.productForm.get('sku');
    const nameControl = this.productForm.get('name');
    const unitControl = this.productForm.get('unit_id');
    const taxControl = this.productForm.get('tax_id');
    const barcodeControl = this.productForm.get('barcode');
    const groupIdControl = this.productForm.get('group_id');

    if (skuControl && skuControl.hasError('required')) {
      errors.push('SKU hàng hóa là bắt buộc');
    }
    if (nameControl && nameControl.hasError('required')) {
      errors.push('Tên hàng hóa là bắt buộc');
    }
    if (unitControl && unitControl.hasError('required')) {
      errors.push('Đơn vị cơ bản là bắt buộc');
    }
    if (taxControl && taxControl.hasError('required')) {
      errors.push('Thuế là bắt buộc');
    }
    if (barcodeControl && barcodeControl.hasError('required')) {
      errors.push('Mã vạch là bắt buộc');
    }
    if (groupIdControl && groupIdControl.hasError('required')) {
      errors.push('Nhóm hàng là bắt buộc');
    }

    if (errors.length > 0) {
      this.message.error(`Vui lòng điền đầy đủ thông tin: ${errors.join(', ')}`);
    }
  }

  // Helper method to safely get form control values (thay thế cho optional chaining)
  private getControlValue(controlName: string): any {
    const control = this.productForm.get(controlName);
    return control ? control.value : null;
  }

  // Permission checking methods
  canEditItem(item: any): boolean {
    return true; // Allow editing all items regardless of company_id
  }

  showPermissionDialog(): void {
    this.modal.warning({
      nzTitle: 'Không có quyền truy cập',
      nzContent: 'Bạn không có quyền chỉnh sửa dữ liệu này.',
      nzOkText: 'Đóng',
      nzOnOk: () => {
        this.router.navigate(['/industry/products']);
      }
    });
  }

  // Handle group selection change
  onGroupChange(groupId: string): void {
    if (groupId) {
      const selectedGroup = this.productGroupOptions.find(group => group.key === groupId);
      if (selectedGroup) {
        this.productForm.patchValue({
          group_code: selectedGroup.code || ''
        });
      }
    } else {
      this.productForm.patchValue({
        group_code: ''
      });
    }
  }

  // Getter methods for easy access to form controls
  get skuControl() { return this.productForm.get('sku'); }
  get nameControl() { return this.productForm.get('name'); }
  get unitControl() { return this.productForm.get('unit_id'); }
  get taxControl() { return this.productForm.get('tax_id'); }
  get barcodeControl() { return this.productForm.get('barcode'); }
  get groupIdControl() { return this.productForm.get('group_id'); }
  get groupCodeControl() { return this.productForm.get('group_code'); }
}