// customer-debt.component.ts
import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Site } from '@bepos/models-v1';
import { OrderService } from '@bo/core/services/data/order.service';
import { CustomerSevice } from '@bo/core/services/data/customer.service';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

interface OrderDebt {
  id: string;
  code: string;
  branch: string;
  createAt?: string;
  status?: string;
  total?: string;
  paidAmount?: string;
  customerName?: string;
  customerCode?: string;
  address?: string;
  phone?: string;
  checked?: boolean;
}

@Component({
  selector: 'app-customer-debt',
  templateUrl: './customer-debt-list.component.html',
  styleUrls: ['./customer-debt-list.component.scss'],
  providers: [DatePipe],
})
export class CustomerDebtListComponent {
  // tìm kiếm và bộ lọc
  selectedBranchId: string = '';
  selectedEmployeeId: string = '';
  branchList: { id: string; name: string }[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  selectedFilter = '7_days';
  filterOptions = [
    { value: '7_days', label: '7 ngày qua' },
    { value: 'today', label: 'Hôm nay' },
    { value: 'yesterday', label: 'Hôm qua' },
  ];
  searchKeyword = '';

  // thời gian
  startDateValue: Date | null = new Date(2025, 5, 17);
  endDateValue: Date | null = new Date();

  //truyền dữ liệu
  rows: OrderDebt[] = [];
  filteredRows: OrderDebt[] = [];

  constructor(
    private message: NzMessageService,
    private siteService: SiteService,
    private orderService: OrderService,
    private datePipe: DatePipe,
    private customerService: CustomerSevice,
  ) { }
  ngOnInit(): void {
    this.loadBranches();
    this.loadOrderDebts();
  }
  loadBranches(): void {
    const request = {
      search_text: '',
      type: '',
      channels: [],
    };

    this.siteService.getAllSite(request).subscribe({
      next: res => {
        const sites: Site[] = res.data.Sites || [];
        this.branchList = sites.map(site => ({
          id: site.id,
          name: site.name,
        }));
        if (this.branchList.length > 0) {
          this.selectedBranchId = this.branchList[0].id;
          this.loadOrderDebts();
        }
      },
    });
  }
  loadOrderDebts(): void {
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      viewType: 'debt',
      fromDate: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      toDate: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }

    this.orderService
      .getAll(requestBody, this.selectedBranchId, queryParams)
      .subscribe({
        next: async res => {
          const methods = res.rows || [];
          const meta = res.meta || { total: 0, page: this.pageIndex };

          const mappedRows = await Promise.all(
            methods.map(async (order: any) => {
              let customerInfo = {
                customerName: '',
                customerCode: '',
                address: '',
                phone: '',
              };
              if (order.customer_id) {
                try {
                  const customerRes = await this.customerService
                    .findOne(order.customer_id)
                    .toPromise();
                  if (customerRes) {
                    customerInfo = {
                      customerName: [
                        customerRes.first_name,
                        customerRes.mid_name,
                        customerRes.last_name,
                      ]
                        .filter(Boolean)
                        .join(' '),
                      customerCode: customerRes.customer_code || '',
                      address: customerRes.address || '',
                      phone: customerRes.phone_number || '',
                    };
                  }
                } catch (error) {
                  console.warn('Lỗi khi lấy thông tin khách hàng:', error);
                }
              }

              return {
                id: order.id,
                code: order.order_no,
                branch: this.getBranchName(order.site_id),
                createAt: order.created_at,
                status:
                  order.status === 'completed' ? 'Chưa đối soát' : 'Hoàn tất',
                total: order.total,
                paidAmount: order.paid_amount,
                ...customerInfo,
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

  getBranchName(siteId: string): string {
    return this.branchList.find(s => s.id === siteId).name;
  }

  onFilterChange(): void {
    this.pageIndex = 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day

    switch (this.selectedFilter) {
      case 'today':
        this.startDateValue = today;
        this.endDateValue = today;
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        this.startDateValue = yesterday;
        this.endDateValue = today; // Changed to yesterday instead of today
        break;
      case '7_days':
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6); // 7 days including today
        this.startDateValue = sevenDaysAgo;
        this.endDateValue = today;
        break;
    }
    this.loadOrderDebts();
  }
  exportReport(): void {
    if (!this.rows || this.rows.length === 0) {
      this.message.warning('Không có dữ liệu để xuất báo cáo');
      return;
    }

    const exportData = this.rows.map((item, index) => ({
      STT: index + 1,
      'Mã phiếu': item.code,
      'Tên đơn vị': item.branch,
      'Mã đối tác': item.customerCode,
      'Tên đối tác': item.customerName,
      'Địa chỉ': item.address,
      'Điện thoại': item.phone,
      Loại: item.status == 'completed' ? 'Chưa đối soát' : 'Hoàn tất',
      'Giá trị': item.total,
      'Dư nợ': item.paidAmount,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = {
      Sheets: { 'Công nợ khách hàng': worksheet },
      SheetNames: ['Công nợ khách hàng'],
    };

    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    FileSaver.saveAs(blob, `cong_no_khach_hang_${Date.now()}.xlsx`);
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadOrderDebts();
  }
  exportToExcel() {
    this.message.success('Xuất dữ liệu thành công');
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadOrderDebts();
  }
  viewDetail(item: any) {
    this.message.info(`Xem chi tiết công nợ của ${item.partnerName}`);
  }
}
