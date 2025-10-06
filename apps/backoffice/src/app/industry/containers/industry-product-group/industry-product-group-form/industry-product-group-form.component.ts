import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BusinessFieldOptions,
  IndustryProductGroupStatus,
  IProductDetail,
  IReStockRequestBody,
  ProductTypeConstants,
} from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';
import { IRowData } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd';
import { IndustryService, ProductService } from '@bo/core/services/data';
import { catchError, finalize, map } from 'rxjs/operators';
import { IProductPriceFormValue } from '@bo/inventory/modals/prices-models';
import { generatePushId } from '@bo/core/utils';
import murmur from 'murmurhash-js';
import { BrandsDirective } from '@bo/shared/components/filters/select-filter/brands.directive';
import { CategoriesDirective } from '@bo/shared/components/filters/select-filter/categories.directive';
import { ProductAttributesDirective } from '@bo/shared/components/filters/select-filter/product-attributes.directive';
import { FileService } from '@bo/core/services/data/file.service';
import { AppContext } from '@bo/core/services/app-context.service';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { UploadFile } from 'ng-zorro-antd/upload';
import { throwError } from 'rxjs';

@Component({
  selector: 'be-industry-product-group-form',
  templateUrl: './industry-product-group-form.component.html',
  styleUrls: ['./industry-product-group-form.component.scss'],
})
export class IndustryProductGroupFormComponent implements OnInit, OnDestroy {
  isLoading = false;
  productGroupForm: FormGroup;
  isEditMode = false;
  currentId: string | null = null;
  businessFieldOptions: Array<{ key: string, label: string }> = [];
  imagePreviews: string[] = [];
  previewVisible = false;
  previewImage: string = '';
  maxFiles = 10;

  isVisiblePrinter = false;
  currentRowPrint: IRowData = {};

  // Danh sách nhóm hàng cha
  parentGroupOptions: Array<{ key: string, code: string, name: string }> = [];

  // Current product group data
  currentProductGroupData: any = null;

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
        this.header.title = 'industry_product_group.update';
        this.loadProductGroupData();
      } else {
        this.isEditMode = false;
        this.currentId = null;
        this.header.title = 'industry_product_group.create';
      }
    });
    this.businessFieldOptions = BusinessFieldOptions.list();

    // Load parent group options only for create mode
    // For edit mode, it will be loaded after product group data is loaded
    if (!this.isEditMode) {
      this.loadParentGroupOptions();
    }
  }

  getBusinessFieldLabel(businessField: string): string {
    return BusinessFieldOptions.getLabel(businessField);
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onBack(): void {
    this.router.navigate(['/industry/product-groups']);
  }

  private loadProductGroupData(): void {
    if (!this.currentId) return;

    this.isLoading = true;
    this.industryService.getById(this.currentId)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response) => {
          if (response && response.error === 0 && response.data) {
            // Allow editing all items regardless of company_id
            this.currentProductGroupData = response.data;
            this.populateForm(response.data);
            // Load parent group options after data is loaded
            this.loadParentGroupOptions();
          } else {
            this.message.error('Không thể tải thông tin nhóm hàng');
            this.router.navigate(['/industry/product-groups']);
          }
        },
        error: (error) => {
          console.error('Error loading product group:', error);
          this.message.error('Có lỗi xảy ra khi tải thông tin nhóm hàng');
          this.router.navigate(['/industry/product-groups']);
        }
      });
  }

  private populateForm(data: any): void {
    this.productGroupForm.patchValue({
      code: data.code || '',
      name: data.name || '',
      business_field: data.business_field || null,
      parent_id: data.parent_id || null,
      images: data.images || []
    });

    // Load image previews
    if (data.images && Array.isArray(data.images)) {
      this.imagePreviews = [...data.images];
    }
  }

  private loadParentGroupOptions(): void {
    this.industryService.getOptions({
      status: IndustryProductGroupStatus.INSPECTED
    }).subscribe({
      next: (response) => {
        console.log('Parent group options response:', response);
        if (response && response.error === 0 && response.data) {
          // Dữ liệu trả về nằm trong data luôn
          const options = response.data;
          let parentOptions = Array.isArray(options) ? options : [];

          // Loại bỏ chính nó khỏi danh sách nếu đang ở chế độ edit
          if (this.isEditMode && this.currentId) {
            parentOptions = parentOptions.filter(option => option.key !== this.currentId);
          }

          this.parentGroupOptions = parentOptions;
          console.log('Loaded parent group options:', this.parentGroupOptions);
        } else {
          console.error('Error loading parent group options:', response);
          this.parentGroupOptions = [];
        }
      },
      error: (error) => {
        console.error('Error loading parent group options:', error);
        this.message.error('Không thể tải danh sách nhóm hàng cha');
        this.parentGroupOptions = [];
      }
    });
  }

  private initForm(): void {
    this.productGroupForm = this.fb.group({
      code: ['', [Validators.required]],
      name: ['', [Validators.required]],
      business_field: ['', [Validators.required]],
      parent_id: [null],
      images: [[]]
    });
  }

  onSubmit(): void {
    if (this.productGroupForm.valid) {
      this.isLoading = true;

      const formData = {
        code: this.getControlValue('code'),
        name: this.getControlValue('name'),
        business_field: this.getControlValue('business_field'),
        parent_id: this.getControlValue('parent_id'),
        images: this.getControlValue('images') || []
      };

      console.log('Form data to send:', formData);

      const apiCall = this.isEditMode
        ? this.industryService.update(this.currentId, formData)
        : this.industryService.create(formData);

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
                ? 'Có lỗi xảy ra khi cập nhật nhóm hàng'
                : 'Có lỗi xảy ra khi tạo nhóm hàng');
              this.message.error(errorMessage);
              return; // Dừng lại, không thực hiện success logic
            }

            // Success case
            const successMessage = this.isEditMode
              ? 'Cập nhật nhóm hàng thành công!'
              : 'Tạo nhóm hàng thành công!';
            this.message.success(successMessage);
            this.router.navigate(['/industry/product-groups']);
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
                ? 'Có lỗi xảy ra khi cập nhật nhóm hàng'
                : 'Có lỗi xảy ra khi tạo nhóm hàng';
            }

            this.message.error(errorMessage);
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/industry/product-groups']);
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
              const control = this.productGroupForm.get('images');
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

    const imgsControl = this.productGroupForm.get('images');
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
    Object.keys(this.productGroupForm.controls).forEach(key => {
      const control = this.productGroupForm.get(key);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });

    // Hiển thị thông báo lỗi cho các trường bắt buộc
    const errors: string[] = [];
    const codeControl = this.productGroupForm.get('code');
    const nameControl = this.productGroupForm.get('name');
    const businessFieldControl = this.productGroupForm.get('business_field');

    if (codeControl && codeControl.hasError('required')) {
      errors.push('Mã nhóm hàng là bắt buộc');
    }
    if (nameControl && nameControl.hasError('required')) {
      errors.push('Tên nhóm hàng là bắt buộc');
    }
    if (businessFieldControl && businessFieldControl.hasError('required')) {
      errors.push('Lĩnh vực kinh doanh là bắt buộc');
    }

    if (errors.length > 0) {
      this.message.error(`Vui lòng điền đầy đủ thông tin: ${errors.join(', ')}`);
    }
  }

  // Helper method to safely get form control values (thay thế cho optional chaining)
  private getControlValue(controlName: string): any {
    const control = this.productGroupForm.get(controlName);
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
        this.router.navigate(['/industry/product-groups']);
      }
    });
  }

  // Getter methods for easy access to form controls
  get codeControl() { return this.productGroupForm.get('code'); }
  get nameControl() { return this.productGroupForm.get('name'); }
  get businessFieldControl() { return this.productGroupForm.get('business_field'); }
  get parentIdControl() { return this.productGroupForm.get('parent_id'); }
}