import { Component, OnInit } from '@angular/core';
import { PromotionGiftService } from '@bo/core/services/data/promotion-gift.service';
import { HeaderService } from '@bo/core/services/header.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { CreateProductPromotionComponent } from '../create/create-product-promotion.component';

export interface PromotionsGiftList {
  id: string;
  name: string;
  code: string;
  totalProduct: string;
  status: string;
  startDate: string;
  endDate: string;
  checked?: boolean;
}

@Component({
  selector: 'app-product-promotion-list',
  templateUrl: './product-promotion-list.component.html',
  styleUrls: ['./product-promotion-list.component.scss'],
})
export class ProductPromotionListComponent implements OnInit {
  rows: PromotionsGiftList[] = [];
  promotions: any[] = [];
  filteredRows: PromotionsGiftList[] = [];
  meta: any = {};
  searchKeyword = '';
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  selectedStatus = 'all';
  dateRange: Date[] = null;
  allChecked = false;
  filter = {
    startDate: null,
    endDate: null,
    status: 'all',
  };

  searchText = '';

  constructor(
    private promotionGiftService: PromotionGiftService,
    private header: HeaderService,
    private modal: NzModalService,
    private message: NzMessageService,
  ) {}
  onCheckAllChange(value: boolean): void {
    this.filteredRows.forEach(row => (row.checked = value));
  }
  ngOnInit() {
    this.header.title = 'Promotion - chính sách / Khai báo sản phẩm khuyến mãi';
    this.loadPromotionsGiftList();
  }
  formatLocalDate(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d
      .getDate()
      .toString()
      .padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadPromotionsGiftList();
  }
  loadPromotionsGiftList() {
    const body = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword;
    }
    if (this.selectedStatus !== 'all') {
      queryParams.status = this.selectedStatus === 'true';
    }
    if (
      this.dateRange &&
      this.dateRange.length === 2 &&
      this.dateRange[0] &&
      this.dateRange[1]
    ) {
      queryParams.start_date = new Date(this.dateRange[0])
        .toISOString()
        .substring(0, 10);
      queryParams.end_date = new Date(this.dateRange[1])
        .toISOString()
        .substring(0, 10);
    }
    this.promotionGiftService.getAll(body, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            const productList = Array.isArray(item.product) ? item.product : [];
            return {
              id: item.id,
              code: item.code,
              name: item.name,
              totalProduct: productList.length,
              status: item.status ? 'active' : 'inactive',
              startDate: item.start_date
                ? this.formatLocalDate(item.start_date)
                : '',
              endDate: item.end_date ? this.formatLocalDate(item.end_date) : '',
            };
          }),
        );
        console.log('dữ liệu: ', mappedRows);
        this.rows = mappedRows;
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
      },
      error: err => {
        console.error('[Load Promotions Error]', err);
      },
    });
  }
  onFilterChange(): void {
    this.pageIndex = 1;
    this.loadPromotionsGiftList();
  }
  onItemChecked(row: any): void {
    const allChecked =
      this.filteredRows.length > 0 && this.filteredRows.every(r => r.checked);
    this.allChecked = allChecked;
  }
  getSelectedItems(): any[] {
    return this.filteredRows.filter(row => row.checked);
  }
  onClearFilters(): void {
    this.searchKeyword = '';
    this.selectedStatus = 'all';
    this.dateRange = null;
    this.pageIndex = 1;
    this.loadPromotionsGiftList();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadPromotionsGiftList();
  }

  onDeleteSelected(): void {
    const selected = this.getSelectedItems();
    const ids = selected.map(item => item.id);

    this.modal.confirm({
      nzTitle: 'Bạn có chắc chắn muốn xoá?',
      nzContent: `Xoá ${ids.length} chương trình thanh toán đã chọn?`,
      nzOkType: 'danger',
      nzOkText: 'Xoá',
      nzCancelText: 'Huỷ',
      nzOnOk: () => {
        this.promotionGiftService.removeMany(ids).subscribe({
          next: () => {
            this.message.success('Xoá thành công');
            this.loadPromotionsGiftList();
          },
        });
      },
    });
  }
  mapStatus(item: any): string {
    // Tùy bạn định nghĩa logic xác định trạng thái
    if (item.is_deleted) return 'deleted';
    const now = new Date();
    const start = new Date(item.created_at);
    const end = item.modified_at ? new Date(item.modified_at) : null;

    if (end && now > end) return 'expired';
    return 'active';
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'green';
      case 'expired':
        return 'red';
      case 'deleted':
        return 'default';
      default:
        return 'blue';
    }
  }
  openModal(title: string, promotionGiftId?: string): void {
    const modalRef = this.modal.create({
      nzTitle: title,
      nzContent: CreateProductPromotionComponent,
      nzComponentParams: {
        id: promotionGiftId, // ID nhóm cần cập nhật
      },
      nzWidth: 1000,
      // nzComponentParams: promotionGiftId ? { promotionGiftId } : {},
      nzFooter: null,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.loadPromotionsGiftList();
      }
    });
  }

  openCreateModal(): void {
    this.openModal('Thêm chương trình khuyến mãi');
  }

  onEdit(row: any): void {
    console.log('row:', row); // kiểm tra log
    if (!row || !row.id) {
      this.message.error('Không tìm thấy dữ liệu chương trình cần chỉnh sửa.');
      return;
    }
    this.openModal('Chỉnh sửa chương trình khuyến mãi', row.id);
  }

  deleteItem(item: any) {
    console.log('Xoá', item.raw);
  }
}
