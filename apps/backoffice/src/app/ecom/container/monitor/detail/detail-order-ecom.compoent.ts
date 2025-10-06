import { Component, Input } from '@angular/core';
import { OrderService } from '@bo/core/services/data/order.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';

@Component({
  selector: 'app-detail-order-ecom',
  templateUrl: './detail-order-ecom.compoent.html',
  styleUrls: ['./detail-order-ecom.compoent.scss'],
})
export class DetailOrderEcomComponent {
  @Input() orderId: string;
  @Input() selectedSiteId: string;
  @Input() selectedEmployeeId: string;
  loading = false;
  selectedOrderDetail: any;
  constructor(
    private orderService: OrderService,
    private message: NzMessageService,
    private modal: NzModalService,
  ) {}
  ngOnInit(): void {
    if (this.orderId) {
      this.loadOrder(this.orderId);
    }
  }
  openInvoiceLink() {}

  loadOrder(id: string): void {
    this.loading = true;
    this.orderService
      .findOneOrder(id, this.selectedSiteId, this.selectedEmployeeId)
      .subscribe({
        next: res => {
          console.log('Đơn hàng trả về :', res);
          if (res && res.data && res.data.Order) {
            this.selectedOrderDetail = res.data.Order;
            this.loading = false;
          } else {
            this.selectedOrderDetail = null;
          }
        },
        error: err => {
          console.error('Lỗi khi tải đơn hàng:', err);
          this.loading = false;
        },
      });
  }
}
