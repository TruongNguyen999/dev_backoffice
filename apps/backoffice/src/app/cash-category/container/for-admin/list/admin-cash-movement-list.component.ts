import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Employee } from '@bepos/models-v1';
import { CashMovementListService } from '@bo/core/services/data/cash-movement.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { HeaderService } from '@bo/core/services/header.service';
import { get7DaysAgo } from '@bo/shared/utils/format-date';
import * as FileSaver from 'file-saver';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import * as XLSX from 'xlsx';
import { CreateTicketComponent } from '../create-ticket/create-ticket.component';

@Component({
  selector: 'app-admin-cash-movement-list',
  templateUrl: './admin-cash-movement-list.component.html',
  styleUrls: ['./admin-cash-movement-list.component.scss'],
  providers: [DatePipe],
})
export class AdminCashMovementListComponent implements OnInit {
  // Thời gian
  startDateValue: Date | null = get7DaysAgo();
  endDateValue: Date | null = new Date();
  selectedTime = '7_days';
  // nhân viên
  employeeList: { id: string; name: string }[] = [];
  selectedEmployeeId: string = '';
  // Phân trang & tìm kiếm & bộ lọc
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';
  selectedTicket = 'all';
  selectedReason = 'all';
  isLoading = false;

  // Truyền dữ liệu qua
  rows: Transaction[] = [];
  filteredRows: Transaction[] = [];
  reports: Report;

  // theo chi nhánh
  // siteName: string = '';
  selectedSiteId: string = '';
  // Biến lưu giá trị từ stronage
  currentUser: any;

  selectedTimeFilter: string = 'all';
  selectedStatusFilter: string = 'all';
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;
  constructor(
    private header: HeaderService,
    private employeeService: EmployeeService,
    private cashMovementService: CashMovementListService,
    private datePipe: DatePipe,
    private modal: NzModalService,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private siteService: SiteService,
  ) {}
  ngOnInit(): void {
    this.header.title = 'Công nợ - Bán sỉ / Thuê - Sổ Quỹ / Danh mục sổ quỹ';

    const userStr = localStorage.getItem('currentUser');
    let is_super_admin = false;
    let is_admin = false;

    if (userStr) {
      const user = JSON.parse(userStr);
      this.currentUser = user;
      is_admin = user.is_admin;
      is_super_admin = user.is_super_admin;

      if (!is_super_admin) {
        const companyId = user.company_id;
        // this.loadCompanyInfo(companyId);
      }
    }

    this.route.queryParams.subscribe(params => {
      const siteId = params['siteId'] || '';
      const siteName = params['siteName'] || '';

      // Nếu là super admin thì cho phép chọn từ queryParams
      if (siteId && is_admin && is_super_admin) {
        this.selectedSiteId = siteId;
        // this.siteName = siteName;
      }

      this.loadCashMovement();
    });

    this.loadEmployees();
  }

  // loadCompanyInfo(companyId: string): void {
  //   this.siteService.findOne(companyId).subscribe({
  //     next: res => {
  //       console.log('dữ liệu res :', res);
  //       console.log('dữ liệu companyId :', companyId);
  //       if (res && res.name) {
  //         this.siteName = res.name;
  //       } else {
  //         this.siteName = 'Không xác định';
  //       }
  //     },
  //     error: err => {
  //       console.error('Không thể lấy thông tin công ty từ company_id:', err);
  //     },
  //   });
  // }

  loadCashMovement(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = { page: this.pageIndex, limit: this.pageSize };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    if (this.selectedEmployeeId.trim()) {
      queryParams.employee_id = this.selectedEmployeeId.trim();
    }
    if (this.selectedSiteId.trim()) {
      queryParams.site_id = this.selectedSiteId.trim();
    }
    if (this.startDateValue) {
      queryParams.from_date = this.datePipe.transform(
        this.startDateValue,
        'yyyy-MM-dd',
      );
    }
    if (this.endDateValue) {
      queryParams.to_date = this.datePipe.transform(
        this.endDateValue,
        'yyyy-MM-dd',
      );
    }
    if (this.selectedTicket && this.selectedTicket !== 'all') {
      queryParams.direction = this.selectedTicket;
    }
    if (this.selectedReason != 'all') {
      queryParams.type = this.selectedReason.trim();
    }

    this.cashMovementService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };
        const employeeNameCache: { [id: string]: string } = {};
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            // let employeeName = '-';
            // const empId = item.created_by_employee_id;
            // if (empId) {
            //   if (employeeNameCache[empId]) {
            //     employeeName = employeeNameCache[empId];
            //   } else {
            //     try {
            //       const emp = await this.employeeService
            //         .findOne(empId)
            //         .toPromise();
            //       if (emp) {
            //         employeeName = emp
            //           ? [emp.last_name, emp.mid_name, emp.first_name]
            //             .filter(Boolean)
            //             .join(' ')
            //           : '-';
            //         employeeNameCache[empId] = employeeName; // cache kết quả
            //       }
            //     } catch (err) {
            //       console.warn('Không tìm thấy nhân viên:', empId);
            //     }
            //   }
            // }

            return {
              id: item.id,
              code: item.code,
              dateTime: item.created_at,
              type: item.direction == 'in' ? 'Phiếu thu' : 'Phiếu chi',
              reason:
                item.type == 'refund_to_customer'
                  ? 'Hoàn tiền cho khách hàng'
                  : item.type == 'sale_income'
                  ? 'Thu nhập bán hàng'
                  : item.type == 'other_income'
                  ? 'Thu nhập khác'
                  : item.type == 'deposit'
                  ? 'Nạp tiền vào quỹ'
                  : item.type == 'withdrawal'
                  ? 'Rút tiền khỏi quỹ'
                  : item.type == 'pay_supplier'
                  ? 'Trả tiền nhà cung cấp'
                  : item.type == 'receive_from_owner'
                  ? 'Nhận tiền từ chủ cửa hàng'
                  : item.type == 'give_to_owner'
                  ? 'Chi tiền cho chủ cửa hàng'
                  : item.type == 'cash_adjustment'
                  ? 'Điều chỉnh quỹ tiền mặt'
                  : item.type == 'opening_balance'
                  ? 'Số dư đầu kỳ'
                  : item.type == 'closing_balance'
                  ? 'Số dư cuối kỳ'
                  : item.type == 'transfer_in'
                  ? 'Nhận tiền chuyển từ nơi khác'
                  : item.type == 'transfer_out'
                  ? 'Chuyển tiền đến nơi khác'
                  : item.type == 'expense'
                  ? 'Chi phí hoạt động'
                  : item.type == 'other_expense'
                  ? 'Chi phí khác'
                  : 'Không xác định',
              amount: item.amount,
              staff: '--', //employeeName,
              source: item.created_app_name == 'portal' ? 'Portal' : 'POS App',
              notes: item.notes,
              status: item.status,
              siteName: item.created_at_site_id,
              direction: item.direction,
            };
          }),
        );
        this.rows = mappedRows;
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
        this.isLoading = false;

        // Set dữ liệu card tổng quan
        this.reports = {
          totalIncome: res.overview_report.total_income || 0,
          totalExpense: res.overview_report.total_expense || 0,
          openingBalance: res.overview_report.opening_balance || 0,
          closingBalance: res.overview_report.closing_balance || 0,
        };

        // res.overview_report.map(item => ({
        //   totalIncome: item.data.total_in || 0,
        //   totalExpense: item.data.total_out || 0,
        //   openingBalance: item.data.opening_balance || 0,
        //   closingBalance: item.data.closing_balance || 0,
        // }));
      },
    });
    // this.cashMovementService
    //   .reportCashbookSummary(requestBody, queryParams)
    //   .subscribe({
    //     next: res => {
    //       console.log('--------------------------------------- Báo cáo tổng hợp sổ quỹ:', res);
    //       const rows = res.rows || [];
    //       this.reports = rows.map(item => ({
    //         totalIncome: item.data.total_in || 0,
    //         totalExpense: item.data.total_out || 0,
    //         openingBalance: item.data.opening_balance || 0,
    //         closingBalance: item.data.closing_balance || 0,
    //       }));
    //     },
    //   });
  }
  filterByTime(date: Date): boolean {
    const now = new Date('2025-06-27 16:42');
    switch (this.selectedTimeFilter) {
      case 'today':
        return this.isSameDay(date, now);
      case 'yesterday':
        return this.isSameDay(date, new Date(now.setDate(now.getDate() - 1)));
      default:
        return true;
    }
  }

  isSameDay(d1: Date, d2: Date): boolean {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredRows.length / this.itemsPerPage);
    this.filteredRows = this.filteredRows.slice(
      (this.currentPage - 1) * this.itemsPerPage,
      this.currentPage * this.itemsPerPage,
    );
  }
  loadEmployees(): void {
    const body = {
      search_text: '',
      page: 1,
      limit: 1000,
    };

    this.employeeService.getAllEmployees(body).subscribe({
      next: res => {
        const employees: Employee[] = res.data.Employees || [];
        this.employeeList = [
          { id: '', name: 'Chọn nhân viên' },
          ...employees.map(emp => ({
            id: emp.id,
            name: [emp.first_name, emp.mid_name, emp.last_name]
              .filter(Boolean)
              .join(' '),
          })),
        ];
      },
    });
  }
  onFilterChange(): void {
    // this.pageIndex = 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day

    switch (this.selectedTime) {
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
      case 'this_month':
        const sameDayLastMonth = new Date(today);
        sameDayLastMonth.setMonth(today.getMonth() - 1);
        // Handle months that don't have this day (e.g., 31st Feb -> March 3rd)
        if (sameDayLastMonth.getMonth() === today.getMonth()) {
          // Invalid day (e.g., 31/05 -> 31/04 → overflowed to 01/05)
          sameDayLastMonth.setDate(0); // last day of previous month
        }
        this.startDateValue = sameDayLastMonth;
        this.endDateValue = today;
        break;

      case 'this_year':
        const sameDayLastYear = new Date(today);
        sameDayLastYear.setFullYear(today.getFullYear() - 1);
        // Same date; handles leap year issues
        if (
          today.getDate() !== sameDayLastYear.getDate() &&
          today.getMonth() === 1 &&
          today.getDate() === 29
        ) {
          // Feb 29 → adjust to Feb 28 in non-leap year
          sameDayLastYear.setDate(28);
        }
        this.startDateValue = sameDayLastYear;
        this.endDateValue = today;
        break;
    }
    this.loadCashMovement();
  }
  exportToExcel(): void {
    // Transaction data
    const transactionData = this.rows.map(row => ({
      'Mã phiếu': row.id || '',
      'Thời gian tạo':
        this.datePipe.transform(row.dateTime, 'dd/MM/yyyy HH:mm') || '',
      'Loại phiếu': row.type || '',
      'Lý do': row.reason || '',
      'Số tiền': row.amount || 0,
      'Nhân viên': row.staff || '',
      Nguồn: row.source || '',
      'Ghi chú': row.notes || '',
      'Tổng thu': '',
      'Tổng chi': '',
      'Tồn đầu kỳ': '',
      'Tồn cuối kỳ': '',
    }));

    // Summary data
    const summaryData = {
      'Mã phiếu': '',
      'Thời gian tạo': '',
      'Loại phiếu': '',
      'Lý do': '',
      'Số tiền': '',
      'Nhân viên': '',
      Nguồn: '',
      'Ghi chú': '',
      'Tổng thu': this.reports.totalIncome || 0,
      'Tổng chi': this.reports.totalExpense || 0,
      'Tồn đầu kỳ': this.reports.openingBalance || 0,
      'Tồn cuối kỳ': this.reports.closingBalance || 0,
    };

    // Combine data
    const exportData = [...transactionData, summaryData];

    // Create worksheet with explicit column order
    const worksheet = XLSX.utils.json_to_sheet(exportData, {
      header: [
        'Mã phiếu',
        'Thời gian tạo',
        'Loại phiếu',
        'Lý do',
        'Số tiền',
        'Nhân viên',
        'Nguồn',
        'Ghi chú',
        'Tổng thu',
        'Tổng chi',
        'Tồn đầu kỳ',
        'Tồn cuối kỳ',
      ],
    });

    // Set column widths (optional, for better readability)
    worksheet['!cols'] = [
      { wch: 15 }, // Mã phiếu
      { wch: 20 }, // Thời gian tạo
      { wch: 15 }, // Loại phiếu
      { wch: 25 }, // Lý do
      { wch: 15 }, // Số tiền
      { wch: 20 }, // Nhân viên
      { wch: 15 }, // Nguồn
      { wch: 30 }, // Ghi chú
      { wch: 15 }, // Tổng thu
      { wch: 15 }, // Tổng chi
      { wch: 15 }, // Tồn đầu kỳ
      { wch: 15 }, // Tồn cuối kỳ
    ];

    const workbook = {
      Sheets: { 'Sổ Quỹ': worksheet },
      SheetNames: ['Sổ Quỹ'],
    };
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
      compression: true,
    });
    this.saveAsFile(excelBuffer, 'so-quy', 'xlsx');
  }

  exportToCSV(): void {
    // Transaction data
    const transactionData = this.rows.map(row => ({
      'Mã phiếu': row.id || '',
      'Thời gian tạo':
        this.datePipe.transform(row.dateTime, 'dd/MM/yyyy HH:mm') || '',
      'Loại phiếu': row.type || '',
      'Lý do': row.reason || '',
      'Số tiền': row.amount || 0,
      'Nhân viên': row.staff || '',
      Nguồn: row.source || '',
      'Ghi chú': row.notes || '',
      'Tổng thu': '',
      'Tổng chi': '',
      'Tồn đầu kỳ': '',
      'Tồn cuối kỳ': '',
    }));

    // Summary data
    const summaryData = {
      'Mã phiếu': '',
      'Thời gian tạo': '',
      'Loại phiếu': '',
      'Lý do': '',
      'Số tiền': '',
      'Nhân viên': '',
      Nguồn: '',
      'Ghi chú': '',
      'Tổng thu': this.reports.totalIncome || 0,
      'Tổng chi': this.reports.totalExpense || 0,
      'Tồn đầu kỳ': this.reports.openingBalance || 0,
      'Tồn cuối kỳ': this.reports.closingBalance || 0,
    };

    // Combine data
    const exportData = [...transactionData, summaryData];

    // Create worksheet with explicit column order
    const worksheet = XLSX.utils.json_to_sheet(exportData, {
      header: [
        'Mã phiếu',
        'Thời gian tạo',
        'Loại phiếu',
        'Lý do',
        'Số tiền',
        'Nhân viên',
        'Nguồn',
        'Ghi chú',
        'Tổng thu',
        'Tổng chi',
        'Tồn đầu kỳ',
        'Tồn cuối kỳ',
      ],
    });

    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    FileSaver.saveAs(blob, `so-quy-${new Date().getTime()}.csv`);
  }

  private saveAsFile(
    buffer: any,
    fileName: string,
    fileExtension: string,
  ): void {
    const data: Blob = new Blob([buffer], {
      type:
        fileExtension === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/octet-stream',
    });
    FileSaver.saveAs(
      data,
      `${fileName}_${new Date().getTime()}.${fileExtension}`,
    );
  }

  changePage(page: number) {
    if (page > 0 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadCashMovement();
    }
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadCashMovement();
  }
  onEmployeeChange(): void {
    this.pageIndex = 1;
    this.loadCashMovement();
  }
  onDateChange(): void {
    this.pageIndex = 1;
    this.loadCashMovement();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadCashMovement();
  }
  openCreateModal(type: 'thu' | 'chi'): void {
    const modalParams: any = {
      ticketType: type,
    };

    // Nếu KHÔNG phải super admin thì truyền company_id làm selectedSiteId
    if (!this.currentUser.is_super_admin && this.currentUser.company_id) {
      modalParams.selectedSiteId = this.currentUser.company_id;
    }
    const modalRef = this.modal.create({
      nzTitle: type === 'thu' ? 'Tạo phiếu thu' : 'Tạo phiếu chi',
      nzContent: CreateTicketComponent,
      nzWidth: 600,
      nzFooter: null,
      nzComponentParams: modalParams,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.loadCashMovement();
      }
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'approved':
        return 'Đã duyệt';
      case 'rejected':
        return 'Đã huỷ';
      case 'pending':
        return 'Chờ duyệt';
      default:
        return 'Không xác định';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'approved':
        return 'status-badge approved';
      case 'rejected':
        return 'status-badge rejected';
      case 'pending':
        return 'status-badge pending';
      default:
        return 'status-badge unknown';
    }
  }
  onStatusClick(transaction: Transaction): void {
    const { status } = transaction;

    if (status === 'rejected') return;
    if (status === 'approved') {
      this.showConfirmCancelModal(transaction);
      return;
    }
    if (status === 'pending') {
      this.showPendingActionsModal(transaction);
      return;
    }
  }

  showConfirmCancelModal(transaction: Transaction): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận huỷ phiếu',
      nzContent: 'Bạn chắc chắn muốn Huỷ phiếu đã chọn?',
      nzOkText: 'Có',
      nzCancelText: 'Không',
      nzOnOk: () => this.updateTransactionStatus(transaction, 'rejected'),
    });
  }

  showPendingActionsModal(transaction: Transaction): void {
    const modalRef = this.modal.create({
      nzTitle: 'Xử lý phiếu chờ duyệt',
      nzContent: 'Bạn muốn thực hiện thao tác nào?',
      nzClosable: true,
      nzMaskClosable: true,
      nzFooter: [
        {
          label: 'Đóng',
          onClick: () => modalRef.destroy(),
          style: {
            backgroundColor: '#d9d9d9', // Màu xám
            color: '#000',
            border: 'none',
          },
        },
        {
          label: 'Duyệt phiếu',
          type: 'primary',
          onClick: () => {
            this.updateTransactionStatus(transaction, 'approved');
            modalRef.destroy();
          },
        },
        {
          label: 'Huỷ phiếu',
          danger: true,
          onClick: () => {
            this.updateTransactionStatus(transaction, 'rejected');
            modalRef.destroy();
          },
          style: {
            backgroundColor: '#f5222d', // Màu đỏ
            color: '#fff',
            border: 'none',
          },
        },
      ],
    });
  }

  updateTransactionStatus(
    transaction: any,
    newStatus: 'approved' | 'rejected',
  ) {
    const updatedTransaction = {
      id: transaction.id,
      amount: transaction.amount,
      direction: transaction.type === 'Phiếu thu' ? 'in' : 'out',
      type:
        transaction.reason === 'Thu nhập bán hàng'
          ? 'sale_income'
          : transaction.reason === 'Hoàn tiền cho khách hàng'
          ? 'refund_to_customer'
          : 'other_income', // fallback nếu lý do khác
      status: newStatus,
      modified_at: new Date().toISOString(),
      approved_by_id: this.currentUser.employee_id || '',
      // approved_at: newStatus === 'approved' ? new Date() : null,
    };

    const siteId = this.selectedSiteId;
    this.cashMovementService.update(updatedTransaction, siteId).subscribe({
      next: res => {
        if (res.error == 0) {
          this.message.success(
            res.msg || `Cập nhật trạng thái phiếu thành công!`,
          );
          this.loadCashMovement();
        } else {
          this.message.warning(
            res.msg ||
              `Đã có lỗi xảy ra, vui lòng liên hệ kỹ thuật viên để được hỗ trợ.`,
          );
        }
      },
      error: () => {
        this.message.error(`Cập nhật trạng thái phiếu thất bại.`);
      },
    });
  }
}

export interface Transaction {
  id: string;
  code: string;
  dateTime: Date;
  type: string;
  reason: string;
  amount: number;
  staff: string;
  source: string;
  notes: string;
  status?: string;
  // siteName?: string;
  direction?: string;
}

export interface Report {
  totalIncome: string;
  totalExpense: string;
  openingBalance: string;
  closingBalance: string;
}
