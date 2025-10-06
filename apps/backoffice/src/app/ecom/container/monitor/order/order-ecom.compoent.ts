import { Component, OnInit } from '@angular/core';
import { Site, Employee } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { OrderService } from '@bo/core/services/data/order.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { DetailOrderEcomComponent } from '../detail/detail-order-ecom.compoent';
import { formatDate } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';

interface EcomOrder {
  employee: string;
  code: string;
  sites: string;
  total: string;
  date: string;
  status: string;
  posStatus: string;
  syncAt: string;
  checked?: boolean;
}
@Component({
  selector: 'app-order-ecom',
  templateUrl: './order-ecom.compoent.html',
  styleUrls: ['./order-ecom.compoent.scss'],
})
export class OrderEcomComponent implements OnInit {
  filters = {
    name: '',
    code: '',
    syncDate: null,
  };
  totalOrders = 0;
  totalSynced = 0;
  totalFailed = 0;
  totalProcessing = 0;

  rows: EcomOrder[] = [];
  filteredRows: EcomOrder[] = [];
  siteList: Site[] = [];
  employeeList: { id: string; name: string }[] = [];
  selectedSiteId: string = '';
  selectedEmployeeId: string = '';
  products: any[] = [];
  filteredProducts: any[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';

  constructor(
    private header: HeaderService,
    private siteService: SiteService,
    // private employeeService: EmployeeService,
    private orderService: OrderService,
    private modal: NzModalService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) { }

  ngOnInit(): void {
    this.loadSites();
  }

  loadSites(): void {
    const body = { limit: 1000, page: 1, search: '' };
    this.siteService.getAllSite(body).subscribe(res => {
      this.siteList = res.data.Sites || [];

      if (this.siteList.length > 0) {
        this.selectedSiteId = this.siteList[0].id;
        this.loadOrderSale();
      }
    });
  }

  onSiteChange(): void {
    if (this.selectedSiteId) {
      this.loadOrderSale();
    } else {
      this.products = [];
      this.filteredProducts = [];
    }
  }
  getEmployeeName(employeeId: string): string {
    return this.employeeList.find(e => e.id === employeeId).name;
  }

  getBranchName(siteId: string): string {
    return this.siteList.find(s => s.id === siteId).name;
  }
  loadOrderSale(): void {
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      orderKind: 'sale',
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }

    this.orderService
      .getAll(requestBody, this.selectedSiteId, queryParams)
      .subscribe({
        next: async res => {
          const methods = res.rows || [];
          const meta = res.meta || { total: 0, page: this.pageIndex };
          this.totalOrders = methods.length;
          this.totalSynced = methods.filter(
            o => o.sync_status === 'synced',
          ).length;
          this.totalFailed = methods.filter(
            o => o.sync_status === 'failed',
          ).length;
          this.totalProcessing = methods.filter(
            o => o.sync_status === 'pending',
          ).length;
          const mappedRows = await Promise.all(
            methods.map(async (order: any) => {
              return {
                id: order.id,
                code: order.order_no,
                employee: this.getEmployeeName(order.created_by_employee_id),
                sites: this.getBranchName(order.site_id),
                total: order.subtotal.toLocaleString('vi-VN') + 'đ',
                date: order.modified_at
                  ? order.modified_at.substring(0, 10)
                  : '00-00-00',
                status:
                  order.status == 'finalized'
                    ? 'Đã hoàn tất'
                    : order.status == 'completed'
                      ? 'Đã hoàn tất'
                      : order.status == 'onhold'
                        ? 'Tạm dừng'
                        : 'Bản nháp',
                posStatus:
                  order.sync_status == 'synced' && order.sync_status !== null
                    ? 'Đã đồng bộ'
                    : order.sync_status == 'failed' &&
                      order.sync_status !== null
                      ? 'Đồng bộ thất bại'
                      : 'Chưa đồng bộ',
                syncAt: order.synced_at
                  ? formatDate(order.synced_at, 'HH:mm dd/MM/yyyy', 'en-US')
                  : '-',
              };
            }),
          );

          this.rows = mappedRows;
          this.filteredRows = [...mappedRows];
          this.total = meta.total;
          this.pageIndex = meta.page;
        },
      });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadOrderSale();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadOrderSale();
  }
  reload(): void {
    this.filters = { name: '', code: '', syncDate: null };
    this.loadOrderSale();
  }

  onView(row: any): void {
    this.modal.create({
      nzTitle: 'Thông tin đơn hàng',
      nzContent: DetailOrderEcomComponent,
      nzWidth: 800,
      nzComponentParams: {
        orderId: row.id,
        selectedSiteId: this.selectedSiteId,
        selectedEmployeeId: this.selectedEmployeeId,
      },
      nzFooter: null,
    });
  }

  syncOrdersToEcom(orderId: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận đồng bộ',
      nzContent: 'Bạn có muốn đồng bộ đơn hàng này lên hệ thống Ecom không?',
      nzOkText: 'Đồng bộ',
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.orderService.syncOrdersToEcom(orderId).subscribe({
          next: res => {
            this.message.success('Đồng bộ đơn hàng thành công!');
            this.loadOrderSale();
          },
          error: err => {
            this.message.error('Đồng bộ thất bại!');
            console.error('Lỗi đồng bộ:', err);
          },
        });
      },
    });
  }
}
