import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'voucher-detail',
  templateUrl: './voucher-detail.component.html',
  styleUrls: ['./voucher-detail.component.scss'],
})
export class VoucherDetailComponent implements OnInit {
  @Input() voucher: any;

  constructor() {}

  ngOnInit(): void {}

  getStatusLabel(status: string): string {
    switch (status) {
      case 'new':
        return 'Mới tạo';
      case 'active':
        return 'Kích hoạt';
      case 'cancelled':
        return 'Đã huỷ';
      case 'expired':
        return 'Hết hạn';
      default:
        return status || '-';
    }
  }
}
