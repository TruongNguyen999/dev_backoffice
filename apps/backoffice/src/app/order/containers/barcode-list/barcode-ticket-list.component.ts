import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { BarcodeTicketService } from '@bo/core/services/data/barcode-ticket.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { BarcodeTicketCreateComponent } from '../barcode-create/barcode-ticket-create.component';
import { NzModalService } from 'ng-zorro-antd';

interface BarcodeTicket {
  id: string;
  createdBy: string;
  createdAt: string;
  note: string;
  status: string;
}

@Component({
  selector: 'app-barcode-ticket-list',
  templateUrl: './barcode-ticket-list.component.html',
  styleUrls: ['./barcode-ticket-list.component.scss'],
  providers: [DatePipe],
})
export class BarcodeTicketListComponent implements OnInit {
  form: FormGroup;
  // bộ lọc và tìm kiếm
  searchKeyword = '';
  selectedStatus = undefined;

  // truyền dữ liệu
  rows: BarcodeTicket[] = [];
  filteredRows: BarcodeTicket[] = [];

  // pagination
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  isLoading = false;

  // time
  startDateValue: Date | null = new Date(2025, 5, 17); // 17/06/2025
  endDateValue: Date | null = new Date();

  constructor(
    private datePipe: DatePipe,
    private barcodeTicketService: BarcodeTicketService,
    private employeeService: EmployeeService,
    private modal: NzModalService,
  ) { }
  selectedFilter = '1_week_ago';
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
  ngOnInit() {
    this.loadBarcodeTicket();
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
    this.loadBarcodeTicket();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadBarcodeTicket();
  }
  loadBarcodeTicket(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      from_date: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      to_date: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    if (this.selectedStatus != undefined) {
      queryParams.status = this.selectedStatus;
    }
    this.barcodeTicketService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const method = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };
        const mappedRows = await Promise.all(
          method.map(async (item: any) => {
            // let createdByName = '';
            // try {
            //   const employee = await this.employeeService
            //     .findOne(item.created_by_employee_id)
            //     .toPromise();
            //   createdByName = this.formatEmployeeName(employee);
            // } catch (error) {
            //   console.warn(
            //     `Không thể load tên nhân viên: ${item.created_by_employee_id}`,
            //     error,
            //   );
            //   createdByName = 'Không xác định';
            // }
            return {
              id: item.id,
              createdBy: "",//createdByName,
              createdAt: item.created_at,
              note: item.note,
              status:
                item.status == 'active' ? 'Đang hoạt động' : 'Không hoạt động',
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
  formatEmployeeName(emp: any): string {
    if (!emp) return 'Không xác định';
    return [emp.first_name, emp.mid_name, emp.last_name]
      .filter(Boolean)
      .join(' ');
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadBarcodeTicket();
  }
  onClearFilters(): void {
    this.searchKeyword = '';
    this.selectedStatus = undefined;
    this.selectedFilter = '1_week_ago';
    this.pageIndex = 1;
    this.loadBarcodeTicket();
  }
  openCreateModal(): void {
    const modalRef = this.modal.create({
      nzTitle: 'Thêm mã vạch',
      nzContent: BarcodeTicketCreateComponent,
      nzFooter: null,
      nzWidth: 800,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.loadBarcodeTicket();
      }
    });
  }
}
