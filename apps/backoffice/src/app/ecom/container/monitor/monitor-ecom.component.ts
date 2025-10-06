import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-monitor-ecom',
  templateUrl: './monitor-ecom.component.html',
  styleUrls: ['./monitor-ecom.component.scss'],
})
export class MonitorEcomComponent implements OnInit {
  filters = {
    type: '',
    status: '',
    dateRange: null as [Date, Date] | null,
  };

  mappedStores = 5;
  totalStores = 7;

  orders = [
    {
      code: 'POS-1001',
      type: 'Sale',
      posStatus: 'Paid',
      syncStatus: 'Đồng bộ thành công',
      updatedAt: '2023-10-27 13:00',
    },
    {
      code: 'POS-1002',
      type: 'Return',
      posStatus: 'Completed',
      syncStatus: 'Đang chờ',
      updatedAt: '2023-10-27 11:05',
    },
    {
      code: 'POS-1004',
      type: 'Refund',
      posStatus: 'Processed',
      syncStatus: 'Thất bại',
      updatedAt: '2023-10-27 12:10',
    },
    // ...
  ];

  filteredOrders = [];

  ngOnInit(): void {
    this.filteredOrders = [...this.orders];
  }

  reset(): void {
    this.filters = { type: '', status: '', dateRange: null };
    this.filteredOrders = [...this.orders];
  }
}
