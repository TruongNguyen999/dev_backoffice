import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-receipt-ecom',
  templateUrl: './receipt-ecom.component.html',
  styleUrls: ['./receipt-ecom.component.scss'],
})
export class ReceiptEcomComponent implements OnInit {
  stats = {
    total: 20,
    success: 12,
    failed: 4,
    processing: 4,
  };

  filters = {
    store: '',
    code: '',
    dateRange: null as [Date, Date] | null,
  };

  receipts = [
    {
      code: 'PI-ECOM-1001',
      store: 'Cửa hàng A',
      type: 'Nhập hàng',
      createdAt: '26/10/2023 10:00',
      status: 'Thành công',
    },
    {
      code: 'PI-ECOM-1002',
      store: 'Cửa hàng B',
      type: 'Điều chỉnh tăng',
      createdAt: '25/10/2023 14:30',
      status: 'Đang xử lý',
    },
    {
      code: 'PI-ECOM-1003',
      store: 'Cửa hàng A',
      type: 'Nhập hàng',
      createdAt: '25/10/2023 09:15',
      status: 'Thất bại',
    },
    // thêm dữ liệu mẫu...
  ];

  filteredReceipts = [];

  ngOnInit(): void {
    this.filteredReceipts = [...this.receipts];
  }

  onSearch(): void {
    this.filteredReceipts = this.receipts.filter(r => {
      const matchStore =
        !this.filters.store ||
        r.store.toLowerCase().includes(this.filters.store.toLowerCase());
      const matchCode =
        !this.filters.code ||
        r.code.toLowerCase().includes(this.filters.code.toLowerCase());
      const matchDate =
        !this.filters.dateRange ||
        this.inRange(
          r.createdAt,
          this.filters.dateRange[0],
          this.filters.dateRange[1],
        );
      return matchStore && matchCode && matchDate;
    });
  }

  inRange(dateStr: string, start: Date, end: Date): boolean {
    const date = new Date(
      dateStr.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$2/$1/$3'),
    );
    return date >= start && date <= end;
  }
}
