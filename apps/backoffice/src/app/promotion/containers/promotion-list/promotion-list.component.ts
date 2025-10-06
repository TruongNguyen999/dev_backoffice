import { Component, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';
import { PromotionService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { FormGroup } from '@angular/forms';
import { NzModalService, NzMessageService } from 'ng-zorro-antd';
import { CreatePromotionComponent } from '../create-promotion/create-promotion.component';
import { DatePipe } from '@angular/common';

export interface Promotions {
  id: string; // Mã chiến dịch
  name: string; // Tên chiến dịch
  type: string; // Nhóm khách hàng (SMS, Email, Zalo, In-app)
  promotion_method: string; // Hình thức ('manual' | 'auto')
  limit_from_date: string; // Ngày bắt đầu (YYYY-MM-DD)
  limit_to_date: string; // Ngày kết thúc (YYYY-MM-DD)
  active: boolean; // Trạng thái: true = Đang chạy
  created_by?: string; // Người tạo
  is_limit_date?: boolean;
  checked?: boolean; // Dùng để chọn checkbox (nếu cần)
}

@Component({
  selector: 'app-promotion-list',
  templateUrl: './promotion-list.component.html',
  styleUrls: ['./promotion-list.component.scss'],
  providers: [DatePipe],
})
export class PromotionListComponent implements OnInit {
  rows: Promotions[] = [];
  searchKeyword = '';
  filteredRows: Promotions[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  selectedActive = 'all';
  selectedType = 'all';
  selectedPromotionForm = 'all';
  allChecked = false;
  dateRange: Date[] = null;
  form: FormGroup;
  isLoading = false;
  constructor(
    private promotionService: PromotionService,
    private header: HeaderService,
    private modal: NzModalService,
    private message: NzMessageService,
    private datePipe: DatePipe,
  ) {}

  // time
  startDateValue: Date | null;
  endDateValue: Date | null;

  selectedFilter = 'all';
  filterOptions = [
    { value: 'all', label: 'Tất cả' },
    { value: '1_week_ago', label: '1 tuần trước' },
    { value: '2_week_ago', label: '2 tuần trước' },
    { value: '1_month_ago', label: '1 tháng trước' },
    { value: '2_month_ago', label: '2 tháng trước' },
    { value: '1_quarter_ago', label: '1 quý trước' },
    { value: '2_quarter_ago', label: '2 quý trước' },
    { value: '1_year_ago', label: '1 năm trước' },
    { value: '2_year_ago', label: '2 năm trước' },
    { value: 'period_of_time', label: 'Khoảng thời gian' },
  ];

  filterRows(): void {
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (!keyword) {
      this.filteredRows = this.rows;
      return;
    }

    this.filteredRows = this.rows.filter(method =>
      method.name.toLowerCase().includes(keyword),
    );
  }
  onFilterChange(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate: Date | null = null;
    let endDate: Date | null = new Date(today);

    switch (this.selectedFilter) {
      case '1_week_ago':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        break;

      case '2_week_ago':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 14);
        break;

      case '1_month_ago':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 1);
        break;

      case '2_month_ago':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 2);
        break;

      case '1_quarter_ago':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 3);
        break;

      case '2_quarter_ago':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 6);
        break;

      case '1_year_ago':
        startDate = new Date(today);
        startDate.setFullYear(today.getFullYear() - 1);
        break;

      case '2_year_ago':
        startDate = new Date(today);
        startDate.setFullYear(today.getFullYear() - 2);
        break;

      case 'period_of_time':
        return;

      case 'all':
      default:
        startDate = null;
        endDate = null;
        break;
    }

    this.startDateValue = startDate;
    this.endDateValue = endDate;
    this.pageIndex = 1;
    this.loadPromotions();
  }
  ngOnInit(): void {
    this.loadPromotions();
  }

  reloadList(): void {
    this.loadPromotions();
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadPromotions();
  }
  onClearFilters(): void {
    this.searchKeyword = '';
    this.selectedActive = 'all';
    this.selectedType = 'all';
    this.selectedPromotionForm = 'all';
    this.selectedFilter = 'all';
    this.pageIndex = 1;
    this.loadPromotions();
  }

  loadPromotions(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      date_from: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      date_to: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword;
    }
    if (this.selectedActive !== 'all') {
      queryParams.active = this.selectedActive;
    }
    if (this.selectedType != 'all') {
      queryParams.type = this.selectedType;
    }
    if (this.selectedPromotionForm != 'all') {
      queryParams.promotion_form = this.selectedPromotionForm;
    }

    this.promotionService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };
        const employeeNameCache: { [id: string]: string } = {};
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id, // Mã chiến dịch
              name: item.name, // Tên chiến dịch
              type: item.type,
              promotion_method: item.promotion_method,
              limit_from_date: item.limit_from_date
                ? this.formatLocalDate(item.limit_from_date)
                : '',
              limit_to_date: item.limit_to_date
                ? this.formatLocalDate(item.limit_to_date)
                : '',
              is_limit_date: item.is_limit_date,
              active: item.active, // Trạng thái: true = Đang chạy
              created_by: "--", // Người tạo
            };
          }),
        );

        this.rows = mappedRows;
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
        this.isLoading = false;
      },
    });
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

  onCheckAllChange(value: boolean): void {
    this.filteredRows.forEach(row => (row.checked = value));
  }
  onItemChecked(row: any): void {
    const allChecked =
      this.filteredRows.length > 0 && this.filteredRows.every(r => r.checked);
    this.allChecked = allChecked;
  }
  getFormattedTime(item: Promotions): string {
    if (
      item.limit_from_date &&
      item.limit_to_date &&
      item.is_limit_date == true
    ) {
      const fromDate = this.formatDateToDDMMYYYY(item.limit_from_date);
      const toDate = this.formatDateToDDMMYYYY(item.limit_to_date);
      return `${fromDate} - ${toDate}`;
    }
    if (
      item.limit_from_date &&
      item.limit_to_date &&
      item.is_limit_date != true
    ) {
      return 'Thời gian đã tắt hoạt động';
    }
    return 'Chưa điều chỉnh thời gian';
  }

  private formatDateToDDMMYYYY(isoString: string): string {
    const date = new Date(isoString);
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  getSelectedItems(): any[] {
    return this.filteredRows.filter(row => row.checked);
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
        this.isLoading = true;
        this.promotionService.removeMany(ids).subscribe({
          next: res => {
            this.isLoading = false;
            this.message.success('Xoá thành công');
            this.reloadList();
          },
        });
      },
    });
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadPromotions();
  }
  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadPromotions();
  }
  openModal(title: string, promotionId?: string): void {
    const modalRef = this.modal.create({
      nzTitle: title,
      nzContent: CreatePromotionComponent,
      nzWidth: 800,
      nzComponentParams: promotionId ? { promotionId } : {},
      nzFooter: null,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.reloadList();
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
}
