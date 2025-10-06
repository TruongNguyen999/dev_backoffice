import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Employee } from '@bepos/models-v1';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { ReportService } from '@bo/core/services/data/report.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import * as saveAs from 'file-saver';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'app-report-detailed-revenue',
  templateUrl: './report-detailed-revenue.component.html',
  styleUrls: ['./report-detailed-revenue.component.scss'],
  providers: [DatePipe],
})
export class ReportDetailedRevenueComponent implements OnInit {
  quickSelect = 'Hôm qua';
  startDate = new Date('2025-06-22');
  endDate = new Date('2025-06-22');
  // nhân viên
  employeeList: { id: string; name: string }[] = [];
  selectedEmployeeId: string = 'all';
  selectedReportType = 'product';
  tableData: any[] = [];
  displayedColumns: { title: string; key: string; width?: string }[] = [];
  isLoanding = false;

  // phân trang & tìm kiếm & biến
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  rows: any[] = [];
  searchKeyword = '';
  filteredRows: any[] = [];
  isExporting = false;

  // thời gian
  startDateValue: Date | null = new Date(
    new Date().setDate(new Date(new Date().setHours(0, 0, 0, 0)).getDate() - 6),
  ); // 7 days including today
  endDateValue: Date | null = new Date();
  summary = {
    totalRevenue: 0,
    netRevenue: 0,
    totalInvoices: 0,
    grossProfit: 0,
    totalDiscount: 0,
    actualRevenue: 0,
    avgInvoiceValue: 0,
    costOfGoodsSold: 0,
  };
  selectedFilter = '7_days';
  filterOptions = [
    { value: '7_days', label: '7 ngày qua' },
    { value: 'today', label: 'Hôm nay' },
    { value: 'yesterday', label: 'Hôm qua' },
  ];
  summaryCards = [];
  reportTypes = [
    {
      value: 'product',
      label: 'Sản phẩm',
    },
    {
      value: 'order',
      label: 'Đơn hàng',
    },
    {
      value: 'payment_method',
      label: 'Phương thức thanh toán',
    },
    {
      value: 'employee',
      label: 'Nhân viên',
    },
    {
      value: 'sales_channel',
      label: 'Kênh bán hàng',
    },
  ];
  filterForm: FormGroup;
  siteGroups: any[] = [];
  siteIds: string[] = [];
  
  constructor(
    private header: HeaderService,
    private employeeService: EmployeeService,
    private datePipe: DatePipe,
    private reportService: ReportService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private fb: FormBuilder,
    private siteGroupService: SiteGroupService,
  ) {
  }

  ngOnInit(): void {
    this.header.title = 'Báo cáo / Báo cáo doanh thu chi tiết';
    this.filterForm = this.fb.group({
      sites: [],
      siteGroupIdForm: [null],
    });
    this.loadEmployees();
    this.loadReportDetailedRevenue();
    // this.loadSiteGroups();
    this.filterForm.get('sites').valueChanges.subscribe((value) => {
      this.siteIds = value;
      this.onSiteChanges();
    });
  }
  
  // loadSiteGroups() {
  //   const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  //   const body = {
  //     limit: 50000, // hoặc tuỳ theo nhu cầu
  //     page: 1,
  //     company_id: currentUser.company_id
  //   };
  //   this.siteGroupService.getAll(body, body).subscribe(res => {
  //     this.siteGroups = res.rows || [];
  //   });
  // }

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
          { id: 'all', name: 'Chọn nhân viên' },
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
    this.loadReportDetailedRevenue();
  }

  onSiteChanges(): void {
    this.loadReportDetailedRevenue(); 
  }

  onDateChange(): void {
    this.loadReportDetailedRevenue(); // Gọi lại load dữ liệu khi thay đổi thời gian
  }

  loadReportDetailedRevenue(): void {
    this.isLoanding = true;
    const requestBody = {};
    let queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      search: this.searchKeyword.trim(),
      list_type: this.selectedReportType,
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
      .reportDetailedRevenue(requestBody, queryParams)
      .subscribe({
        next: res => {
          console.log('Dữ liệu trả về:', res);

          const row0: any = res && res.rows ? res.rows : {};
          const overviewArr = row0.overview || [];
          const listData = row0.list_data || [];

          console.log('Dữ liệu overviewArr trả về:', overviewArr);

          this.summaryCards = overviewArr.map(item => ({
            label: item.name,
            value: item.value || 0,
          }));

          const getValue = (name: string) =>
            (overviewArr.find(o => o.name === name) || {}).value || 0;

          this.summary = {
            totalRevenue: getValue('Tổng Doanh thu'),
            netRevenue: getValue('Doanh thu Thuần'),
            totalInvoices: getValue('Tổng số Hóa đơn'),
            grossProfit: getValue('Lợi nhuận gộp'),
            totalDiscount: getValue('Tổng Giảm giá'),
            actualRevenue: getValue('Doanh thu Thực tế'),
            avgInvoiceValue: getValue('Giá trị TB/Hóa đơn'),
            costOfGoodsSold: getValue('Tiền vốn bán hàng'),
          };

          this.rows = listData;
          this.filteredRows = [...listData];
          this.total = listData.length;
          this.isLoanding = false;
        },
      });
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadReportDetailedRevenue();
  }
  onEmployeeChange(page: number): void {
    this.pageIndex = page;
    this.loadReportDetailedRevenue();
  }

  onExcelExport(): void {
    if (this.isExporting) return;
    this.isExporting = true;

    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      search: this.searchKeyword.trim(),
      list_type: this.selectedReportType,
      employee_id:
        this.selectedEmployeeId === 'all' ? '' : this.selectedEmployeeId,
      // Thêm thời gian vào queryParams
      from_date: this.startDateValue
        ? this.datePipe.transform(this.startDateValue, 'yyyy-MM-dd')
        : '',
      to_date: this.endDateValue
        ? this.datePipe.transform(this.endDateValue, 'yyyy-MM-dd')
        : '',
    };
    this.reportService
      .reportDetailedRevenue(requestBody, queryParams)
      .subscribe({
        next: res => {
          console.log('Dữ liệu trả về:', res);

          const row0: any = res && res.rows ? res.rows : {};
          const overviewArr = row0.overview || [];
          const listData = row0.list_data || [];

          this.summaryCards = overviewArr.map(item => ({
            label: item.name,
            value: item.value || 0,
          }));

          const getValue = (name: string) =>
            (overviewArr.find(o => o.name === name) || {}).value || 0;

          // Lấy tên các cột từ dữ liệu đầu tiên
          if (listData.length === 0) {
            this.message.warning('Không có dữ liệu để xuất');
            this.isExporting = false;
            return;
          }

          const firstRow = listData[0];
          const headers = Object.keys(firstRow);

          // Tạo nội dung HTML cho Excel với overview và dữ liệu chi tiết
          const fileName = `bao_cao_doanh_thu_chi_tiet.xls`;
          let excelContent = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
              <meta charset="UTF-8">
              <!--[if gte mso 9]>
              <xml>
                <x:ExcelWorkbook>
                  <x:ExcelWorksheets>
                    <x:ExcelWorksheet>
                      <x:Name>Báo cáo doanh thu</x:Name>
                      <x:WorksheetOptions>
                        <x:DisplayGridlines/>
                      </x:WorksheetOptions>
                    </x:ExcelWorksheet>
                  </x:ExcelWorksheets>
                </x:ExcelWorkbook>
              </xml>
              <![endif]-->
              <style>
                .header { background-color: #f0f0f0; font-weight: bold; }
                .overview { background-color: #e6f3ff; }
                .number-cell { mso-number-format:"#,##0"; }
              </style>
            </head>
            <body>
              <table>
                <!-- Phần tổng quan -->
                <tr class="overview">
                  <td colspan="${headers.length}" style="font-weight: bold; font-size: 14pt;">TỔNG QUAN</td>
                </tr>`;

          // Thêm dữ liệu tổng quan
          overviewArr.forEach(item => {
            excelContent += `
                <tr class="overview">
                  <td>${item.name}</td>
                  <td class="number-cell" colspan="${headers.length -
                    1}">${item.value || 0}</td>
                </tr>`;
          });

          // Thêm dòng trống phân cách
          excelContent += `
                <tr><td colspan="${headers.length}">&nbsp;</td></tr>
                <!-- Header cho dữ liệu chi tiết -->
                <tr class="header">`;

          // Thêm headers
          headers.forEach(header => {
            excelContent += `<td>${header}</td>`;
          });
          excelContent += '</tr>';

          // Thêm dữ liệu chi tiết
          listData.forEach(row => {
            excelContent += '<tr>';
            headers.forEach(header => {
              // Kiểm tra nếu giá trị là số để áp dụng định dạng số
              const value = row[header];
              const isNumber = !isNaN(value) && value !== '';
              excelContent += isNumber
                ? `<td class="number-cell">${value}</td>`
                : `<td>${value || ''}</td>`;
            });
            excelContent += '</tr>';
          });

          excelContent += `
              </table>
            </body>
            </html>`;

          const blob = new Blob([excelContent], {
            type: 'application/vnd.ms-excel;charset=utf-8',
          });
          saveAs(blob, fileName);

          this.isExporting = false;
          this.message.success(
            this.transloco.translate('reports_inventory.export_success'),
          );
        },
        error: err => {
          this.isExporting = false;
          this.message.error('Đã xảy ra lỗi khi xuất dữ liệu');
          console.error(err);
        },
      });
  }
}
