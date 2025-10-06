import { Component } from '@angular/core';

@Component({
  selector: 'app-brand-update',
  templateUrl: './brand-update.component.html',
  styleUrls: ['./brand-update.component.scss'],
})
export class BrandUpdateComponent {
  isVisible = true;

  brand = {
    code: '43178',
    name: 'Thọ Phát',
    businessField: 'Thực phẩm',
    status: 'active',
    subdomain: 'tho-phat',
    website: 'https://thophat.com/',
    logoUrl: 'assets/images/thophat.png',
    representative: 'Nguyễn Văn An',
    taxCode: '0312345687',
    phone: '0912345678',
    address: 'Nguyễn Tri Phương, Phường An Đông, Thành phố HCM',
    workTime: '08:00 - 17:00',
  };

  policies = [
    {
      id: 1,
      name: 'Giấy phép công ty/cửa hàng',
      date: '15/02/2023',
      status: 'Đang áp dụng',
    },
    {
      id: 2,
      name: 'Chính sách đối tác',
      date: '25/03/2023',
      status: 'Đang áp dụng',
    },
    {
      id: 3,
      name: 'Chính sách giao hàng',
      date: '10/04/2023',
      status: 'Ngừng áp dụng',
    },
  ];

  close(): void {
    this.isVisible = false;
  }

  save(): void {
    console.log('Lưu thành công:', this.brand);
    this.close();
  }

  editPolicy(policyId: number): void {
    console.log('Chỉnh sửa chính sách ID:', policyId);
  }
}
