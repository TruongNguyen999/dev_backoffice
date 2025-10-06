import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomerGroupSevice } from '@bo/core/services/data/customer-group.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd';
import { CustomerTypeCreateComponent } from '../create/customer-type-create.component';
import { HeaderService } from '@bo/core/services/header.service';

interface CustomerType {
  id: string;
  code: string;
  name: string;
  note?: string;
  icon_url?: string;
}

@Component({
  selector: 'app-customer-type',
  templateUrl: './customer-type-list.component.html',
  styleUrls: ['./customer-type-list.component.scss'],
})
export class CustomerTypeListComponent implements OnInit {
  list: CustomerType[] = [];
  visible = false;
  form: FormGroup;
  imageUrl: string | null = null;
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';
  rows: CustomerType[] = [];
  isLoading = false;
  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private customerGroupService: CustomerGroupSevice,
    private modal: NzModalService,
    private header: HeaderService,
  ) {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      note: [''],
      icon: [null],
    });
  }

  ngOnInit() {
    this.header.title = 'Loại khách hàng';
    this.loadList();
  }

  loadList(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    this.customerGroupService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id,
              code: item.code,
              name: item.name,
              note: item.notes,
              icon_url: item.name,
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
  onSearch(): void {
    this.pageIndex = 1;
    this.loadList();
  }
  handleCancel() {
    this.visible = false;
  }

  handleOk() {
    if (this.form.invalid) {
      this.message.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const { id, code, name, note } = this.form.value;
    const exists = this.list.some(item => item.code === code);
    if (exists) {
      this.message.error('Mã đã tồn tại');
      return;
    }

    const newItem: CustomerType = {
      id,
      code,
      name,
      note,
      icon_url: this.imageUrl || undefined,
    };

    this.list = [...this.list, newItem];
    this.message.success('Thêm loại khách hàng thành công');
    this.visible = false;
  }

  beforeUpload = (file: File): boolean => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isJpgOrPng) {
      this.message.error('Chỉ hỗ trợ JPG/PNG!');
      return false;
    }
    if (!isLt2M) {
      this.message.error('Ảnh phải nhỏ hơn 2MB!');
      return false;
    }
    this.getBase64(file, img => (this.imageUrl = img));
    return false;
  };

  private getBase64(file: File, callback: (img: string) => void): void {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => callback(reader.result as string);
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadList();
  }
  openCreateModal(cus: CustomerType): void {
    const modalRef = this.modal.create({
      nzTitle:
        cus != null ? 'Chỉnh sửa loại khách hàng' : 'Thêm loại khách hàng',
      nzContent: CustomerTypeCreateComponent,
      nzComponentParams: cus,
      nzFooter: null,
      nzWidth: 600,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.loadList();
      }
    });
  }
}
