import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FileService } from '@bo/core/services/data/file.service';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { CustomerGroupSevice } from '@bo/core/services/data/customer-group.service';
import { NzModalRef } from 'ng-zorro-antd';
import { TranslocoService } from '@ngneat/transloco';
import { UtilsService } from '@bo/core/services/utils/utils.service';

@Component({
  selector: 'be-customer-type-create',
  templateUrl: './customer-type-create.component.html',
  styleUrls: ['./customer-type-create.component.scss'],
})
export class CustomerTypeCreateComponent implements OnInit {
  logoPreview: string | null = null;
  customerTypeForm: FormGroup;
  fileList: any[] = [];
  @Input() id: string | null = null;
  @Input() code: string | null = null;
  @Input() name: string | null = null;
  @Input() note: string | null = null;
  @Input() icon: string | null = null;

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private fileService: FileService,
    private customerGroupService: CustomerGroupSevice,
    private modalRef: NzModalRef,
    private transloco: TranslocoService,
    private utils: UtilsService
  ) {
    this.customerTypeForm = this.fb.group({
      id: [''],
      code: ['', Validators.required],
      name: ['', Validators.required],
      note: [''],
      icon: [null],
    });
  }

  ngOnInit(): void {
    this.customerTypeForm.patchValue({
      id: this.id,
      code: this.code,
      name: this.name,
      note: this.note,
      icon: this.icon,
    });
    if (this.icon) {
      const fullUrl = this.utils.getFullImageUrl(this.icon);

      this.logoPreview = fullUrl;
      this.fileList = [
        {
          uid: '-1',
          name: 'Ảnh hiện tại',
          status: 'done',
          url: fullUrl,
        },
      ];
    }
  }

  beforeUpload = (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      this.message.warning(this.transloco.translate('only_allow_upload_image'));
      return false;
    }
    this.fileService.upload(file).subscribe({
      next: res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const uploadedFiles = res.data['uploadFiles'] || [];
          if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
            var uploadedUrl = uploadedFiles[0]['urlPath'];
            if (uploadedUrl) {
              uploadedUrl = this.utils.getFullImageUrl(uploadedUrl);

              this.customerTypeForm.patchValue({ icon: uploadedUrl });
              this.logoPreview = uploadedUrl;
              this.fileList = [
                {
                  uid: '-1',
                  name: file.name,
                  status: 'done',
                  url: uploadedUrl,
                },
              ];
              // console.log('Địa chỉ ảnh được upload:', fullUrl); // In ra địa chỉ ảnh
            }
            // console.log('Địa chỉ ảnh được upload:', uploadedUrl); // In ra địa chỉ ảnh
            this.customerTypeForm.patchValue({ icon: uploadedUrl });
            this.logoPreview = uploadedUrl;
            this.fileList = [
              { uid: '-1', name: file.name, status: 'done', url: uploadedUrl },
            ];
            this.message.success('Upload ảnh thành công!');
          }
        } else {
          this.message.error('Upload ảnh thất bại!');
        }
      },
      error: () => {
        this.message.error('Upload ảnh thất bại!');
      },
    });

    return false;
  };

  logImageUrl(url: string): void {
    console.log('Địa chỉ ảnh xem trước:', url);
  }

  onFileChange(event: any): void {
    if (event.type === 'removed') {
      // Xử lý khi file bị xóa
      this.customerTypeForm.patchValue({ icon: null });
      this.logoPreview = null;
      this.fileList = [];
    } else if (event.type === 'success') {
      console.log('-----------------okelaaaaaaa');
      // Xử lý khi file được upload thành công
      const uploadedFile = event.file;
      if (
        uploadedFile &&
        uploadedFile.response &&
        uploadedFile.response.error === 0
      ) {
        var uploadedUrl = uploadedFile.response.data.uploadFiles[0].urlPath;
        if (uploadedUrl) {
          uploadedUrl = this.utils.getFullImageUrl(uploadedUrl);
          // console.log('-----------------Địa chỉ ảnh được upload:', uploadedUrl);
          this.customerTypeForm.patchValue({ icon: uploadedUrl });
          this.logoPreview = uploadedUrl;
          this.fileList = [
            {
              uid: uploadedFile.uid || '-1',
              name: uploadedFile.name,
              status: 'done',
              url: uploadedUrl,
            },
          ];
        }
      }
    }
  }

  onSubmit(): void {
    if (this.customerTypeForm.invalid) {
      this.message.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const formValue = this.customerTypeForm.value;

    const payload = {
      code: formValue.code,
      name: formValue.name,
      notes: formValue.note,
      images: formValue.icon ? [formValue.icon] : [],
      available_at_all_sites: true,
    };

    if (formValue.id && formValue.id.length > 0) {
      this.customerGroupService.update(payload, formValue.id).subscribe({
        next: res => {
          if (res.error === 0) {
            this.message.success(
              res.msg || 'Cập nhật nhóm khách hàng thành công!',
            );
            this.modalRef.close('success');
          } else {
            this.message.error(res.msg || 'Cập nhật nhóm khách hàng thất bại!');
          }
        },
      });
    } else {
      this.customerGroupService.create(payload).subscribe({
        next: res => {
          if (res.error === 0) {
            this.message.success('Tạo nhóm khách hàng thành công!');
            this.modalRef.close('success');
          } else {
            this.message.error(res.msg || 'Tạo nhóm khách hàng thất bại!');
          }
        },
      });
    }
  }

  closeModal(): void {
    // Đóng modal
  }
}
