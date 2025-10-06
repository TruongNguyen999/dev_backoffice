import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HeaderService } from '@bo/core/services/header.service';
import { Employee, Site } from '@bepos/models-v1';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { ReportService } from '@bo/core/services/data/report.service';
import { DatePipe } from '@angular/common';
import { NzMessageService } from 'ng-zorro-antd';
import * as saveAs from 'file-saver';
import { TranslocoService } from '@ngneat/transloco';
import { startWith } from 'rxjs/operators';

interface ReportEndDay {
  employeeId: String;
  employeeName: String;
  endTime: String; // dd/MM/yy
  hours: String;
  cashHandoverTotal: String;
  discrepancyAmount: String;
  totalReceipts: String;
  totalExpenses: String;
}

@Component({
  selector: 'app-report-end-day',
  templateUrl: './report-end-day.component.html',
  styleUrls: ['./report-end-day.component.scss'],
  providers: [DatePipe],
})
export class ReportEndDayComponent implements OnInit {
  filterForm: FormGroup;
  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    private employeeService: EmployeeService,
    private siteService: SiteService,
    private reportService: ReportService,
    private datePipe: DatePipe,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) { 
     this.filterForm = this.fb.group({
      sites: [null],
    });
  }
  displayedColumns: string[] = [
    'employeeId',
    'employeeName',
    'startDate',
    'totalCash',
    'variance',
    'revenue',
    'expenses',
  ];
  selectedFilter = '7_days';
  selectedEmployee: string | null = null;
  selectedStatus = 'all';
  // thời gian
  startDateValue: Date | null = new Date(2025, 5, 17); // 17/06/2025
  endDateValue: Date | null = new Date();
  // nhân viên
  employeeList: { id: string; name: string }[] = [];
  selectedEmployeeId: string = 'all';
  // chi nhánh
  // selectedBranchId: string = '';
  // branchList: { id: string; name: string }[] = [];

  // phân trang & tìm kiếm & biến
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  rows: ReportEndDay[] = [];
  searchKeyword = '';
  filteredRows: ReportEndDay[] = [];
  isExporting = false;

  filterOptions = [
    { value: '7_days', label: '7 ngày qua' },
    { value: 'today', label: 'Hôm nay' },
    { value: 'yesterday', label: 'Hôm qua' },
  ];
  differenceState = [
    { value: 'all', name: 'Tất cả' },
    { value: 'has_difference', name: 'Có chênh lệch bất kì khác 0' },
    { value: 'no_difference', name: 'Không có chênh lệch (bằng 0)' },
    { value: 'positive', name: 'Chênh lệch dương (thừa tiền)' },
    { value: 'negative', name: 'Chênh lệch âm (thiếu tiền)' },
  ];
  siteIds: string[] = [];

  loadEmployees(): void {
    const body = {
      search_text: '',
      page: 1,
      limit: 1000,
    };

    this.employeeService.getAllEmployees(body, true).subscribe({
      next: res => {
        const employees: Employee[] = res.data.Employees || [];
        this.employeeList = [
          { id: 'all', name: 'Chọn nhân viên' }, // Thêm mục mặc định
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

  onExcelExport(): void {
    if (this.isExporting) return;
    this.isExporting = true;

    const requestBody = {};

    let queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      search: this.searchKeyword.trim(),
      discrepancy_status: this.selectedStatus,
      employee_id:
        this.selectedEmployeeId === 'all' ? '' : this.selectedEmployeeId,
      // Thêm thời gian vào queryParams
      from_date: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      to_date: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
      site_id: this.siteIds.join(',')
    };
    if (this.siteIds.length === 0) {
      queryParams = delete queryParams['site_ids'];
    }
    this.reportService
      .reportEndPosSession(requestBody, '', queryParams)
      .subscribe({
        next: async res => {
          const methods = res.rows || [];
          const meta = res.meta || { total: 0, page: this.pageIndex };
          if (!methods.length) {
            // ✅ Trường hợp rỗng: reset dữ liệu và có thể hiển thị thông báo
            this.rows = [];
            this.filteredRows = [];
            this.total = 0;

            // this.message.warning('Không có dữ liệu phù hợp với bộ lọc.');
            return;
          }
          // Xử lý lấy thông tin site cho mỗi phương thức
          const mappedRows = await Promise.all(
            methods.map(async (item: any) => {
              return {
                employeeId: item.employee_id,
                employeeName: item.employee_name,
                endTime: this.datePipe.transform(item.end_time, 'dd/MM/yyyy'),
                hours: `${this.datePipe.transform(
                  item.start_time,
                  'HH:mm',
                )} - ${this.datePipe.transform(item.end_time, 'HH:mm')}`,
                cashHandoverTotal: item.cash_handover_total,
                discrepancyAmount: item.discrepancy_amount,
                totalReceipts: item.total_receipts,
                totalExpenses: item.total_expenses,
              };
            }),
          );

          this.isExporting = false;
          const fileName = `import_export_by_enday_report.xls`;

          // Tạo nội dung HTML cho Excel
          let excelContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
              <meta charset="UTF-8">
              <!--[if gte mso 9]>
              <xml>
                <x:ExcelWorkbook>
                  <x:ExcelWorksheets>
                    <x:ExcelWorksheet>
                      <x:Name>Sheet1</x:Name>
                      <x:WorksheetOptions>
                        <x:DisplayGridlines/>
                      </x:WorksheetOptions>
                    </x:ExcelWorksheet>
                  </x:ExcelWorksheets>
                </x:ExcelWorkbook>
              </xml>
              <![endif]-->
            </head>
            <body>
              <table>
                <tr>
                  <th>STT</th>
                  <th>Tên nhân viên</th>
                  <th>Ngày kết ca</th>
                  <th>Giờ (Mở - Kết)</th>
                  <th>Tổng tiền mặt kết ca</th>
                  <th>Chênh lệch</th>
                  <th>Doanh thu trong ca</th>
                  <th>Tổng chi trong ca</th>
                </tr>`;

          // Thêm dữ liệu vào bảng
          mappedRows.forEach(row => {
            excelContent += `
              <tr>
                <td>${row.employeeId || ''}</td>
                <td>${row.employeeName || ''}</td>
                <td>${row.endTime || ''}</td>
                <td>${row.hours || ''}</td>
                <td style="mso-number-format:'#,##0'">${row.cashHandoverTotal || '0'}</td>
                <td style="mso-number-format:'#,##0'">${row.discrepancyAmount || '0'}</td>
                <td style="mso-number-format:'#,##0'">${row.totalReceipts || '0'}</td>
                <td style="mso-number-format:'#,##0'">${row.totalExpenses || '0'}</td>
              </tr>`;
          });

          excelContent += `
              </table>
            </body>
            </html>`;

          const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
          saveAs(blob, fileName);
          this.message.success(
            this.transloco.translate('reports_inventory.export_success'),
          );
        },
        error: err => {
          this.message.error('Đã xảy ra lỗi khi tải dữ liệu.');
          console.error(err);
        },
      });
  }

  // loadBranches(): void {
  //   const request = {
  //     search_text: '',
  //     type: '',
  //     channels: [],
  //   };

  //   this.siteService.getAllSite(request, true).subscribe({
  //     next: res => {
  //       console.log('----------------------------------------- Branches loaded:', res);
  //       const sites: Site[] = res.data.Sites || [];
  //       this.branchList = sites.map(site => ({
  //         id: site.id,
  //         name: site.name,
  //       }));
  //       if (this.branchList.length > 0) {
  //         this.selectedBranchId = this.branchList[0].id;
  //         this.loadReportEndDay();
  //       }
  //     },
  //   });
  // }

  ngOnInit(): void {
    this.header.title = 'Báo cáo / Báo cáo kết ca';
    this.loadEmployees();
    // this.loadBranches();
    this.filterForm.get('sites').valueChanges.subscribe((value) => {
      this.siteIds = value;
      this.onSiteChange();
    });    
    this.onSiteChange();
  }

  loadReportEndDay(): void {
    const requestBody = {};

    let queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      search: this.searchKeyword.trim(),
      discrepancy_status: this.selectedStatus,
      employee_id:
        this.selectedEmployeeId === 'all' ? '' : this.selectedEmployeeId,
      // Thêm thời gian vào queryParams
      from_date: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      to_date: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
      site_ids: this.siteIds.join(',')
    };
    if (this.siteIds.length === 0) {
      queryParams = delete queryParams['site_ids'];
    }
    this.reportService
      .reportEndPosSession(requestBody, '', queryParams)
      .subscribe({
        next: async res => {
          const methods = res.rows || [];
          const meta = res.meta || { total: 0, page: this.pageIndex };
          if (!methods.length) {
            // ✅ Trường hợp rỗng: reset dữ liệu và có thể hiển thị thông báo
            this.rows = [];
            this.filteredRows = [];
            this.total = 0;

            // this.message.warning('Không có dữ liệu phù hợp với bộ lọc.');
            return;
          }
          // Xử lý lấy thông tin site cho mỗi phương thức
          const mappedRows = await Promise.all(
            methods.map(async (item: any) => {
              return {
                employeeId: item.employee_id,
                employeeName: item.employee_name,
                endTime: this.datePipe.transform(item.end_time, 'dd/MM/yyyy'),
                hours: `${this.datePipe.transform(
                  item.start_time,
                  'HH:mm',
                )} - ${this.datePipe.transform(item.end_time, 'HH:mm')}`,
                cashHandoverTotal: item.cash_handover_total,
                discrepancyAmount: item.discrepancy_amount,
                totalReceipts: item.total_receipts,
                totalExpenses: item.total_expenses,
              };
            }),
          );

          this.rows = mappedRows;
          this.filteredRows = [...mappedRows];
          this.total = meta.total;
          this.pageIndex = meta.page;
        },
        error: err => {
          this.message.error('Đã xảy ra lỗi khi tải dữ liệu.');
          console.error(err);
        },
      });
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

    this.loadReportEndDay();
  }

  onDateChange(): void {
    console.log('Date changed');
    this.loadReportEndDay(); // Gọi lại load dữ liệu khi thay đổi thời gian
  }

  onEmployeeChange(): void {
    this.loadReportEndDay(); // Gọi lại load dữ liệu khi thay đổi nhân viên
  }
  onSiteChange(): void {
    this.loadReportEndDay(); // Gọi lại load dữ liệu khi thay đổi nhân viên
  }

  onStatusChange(): void {
    this.loadReportEndDay(); // Gọi lại load dữ liệu khi thay đổi trạng thái
  }
}
