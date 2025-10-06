import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Site } from '@bepos/models-v1';
import { CashMovementListService } from '@bo/core/services/data/cash-movement.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

export interface InformationSite {
  siteId?: string;
  siteName: string;
  status: string;
  totalIncome: number;
  totalExpense: number;
  openingBalance: number;
  closingBalance: number;
}

@Component({
  selector: 'app-list-site-cash-movement',
  templateUrl: './list-site-cash-movement.component.html',
  styleUrls: ['./list-site-cash-movement.component.scss'],
  providers: [DatePipe],
})
export class ListSiteCashMovementComponent implements OnInit {
  // truyền dữ liệu
  rows: InformationSite[] = [];
  filteredRows: InformationSite[] = [];

  // phân trang & tìm kiếm
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';
  // bộ lọc theo thời gian
  startDateValue: Date | null = new Date(2025, 5, 17);
  endDateValue: Date | null = new Date();
  selectedTime = '7_days';
  // loading
  isLoading = true;
  dateRange: Date[] = [];
  status = 'active';
  region = 'mienbac';
  storeStatuses = [
    { label: 'Đang hoạt động', value: 'active' },
    { label: 'Ngừng hoạt động', value: 'inactive' },
  ];

  regions = [
    { label: 'Miền Bắc', value: 'mienbac' },
    { label: 'Miền Trung', value: 'mientrung' },
    { label: 'Miền Nam', value: 'miennam' },
  ];

  constructor(
    private siteService: SiteService,
    private router: Router,
    private cashMovementService: CashMovementListService,
    private datePipe: DatePipe,
  ) { }
  ngOnInit(): void {
    this.loadSites();
  }
  loadSites(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }

    this.siteService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            // Gọi reportCashbookSummary cho từng site
            let totalIncome = 0;
            let totalExpense = 0;
            let openingBalance = 0;
            let closingBalance = 0;

            try {
              const summaryRes = await this.cashMovementService
                .reportCashbookSummary(requestBody, {
                  site_id: item.id,
                  from_date: this.datePipe.transform(
                    this.startDateValue,
                    'yyyy-MM-dd',
                  ),
                  to_date: this.datePipe.transform(
                    this.endDateValue,
                    'yyyy-MM-dd',
                  ),
                })
                .toPromise();

              const summary = summaryRes.rows[0].data || {};
              totalIncome = summary.total_in || 0;
              totalExpense = summary.total_out || 0;
              openingBalance = summary.opening_balance || 0;
              closingBalance = summary.closing_balance || 0;
            } catch (err) {
              console.warn(`Không thể lấy báo cáo cho site ${item.id}:`, err);
            }

            return {
              siteId: item.id,
              siteName: item.name,
              status:
                item.active === false ? 'Không hoạt động' : 'Đang hoạt động',
              totalIncome,
              totalExpense,
              openingBalance,
              closingBalance,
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

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadSites();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadSites();
  }
  onView(site: InformationSite): void {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return;

    const user = JSON.parse(userStr);
    const { is_admin, is_super_admin } = user;

    if (is_admin && is_super_admin) {
      this.router.navigate(['/cash-movement/list-admin'], {
        queryParams: {
          siteName: site.siteName,
          siteId: site.siteId || '',
        },
      });
    } else {
      alert('Bạn không có quyền xem chi tiết sổ quỹ này.');
    }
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
    this.loadSites();
  }
  exportReport(): void {
    if (!this.rows || this.rows.length === 0) {
      alert('Không có dữ liệu để xuất báo cáo.');
      return;
    }

    const exportData = this.rows.map(row => ({
      'Tên cửa hàng': row.siteName,
      'Trạng thái': row.status,
      'Tồn đầu kỳ': row.openingBalance,
      'Tổng thu': row.totalIncome,
      'Tổng chi': row.totalExpense,
      'Tồn cuối kỳ': row.closingBalance,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const workbook: XLSX.WorkBook = {
      Sheets: { 'Báo cáo sổ quỹ': worksheet },
      SheetNames: ['Báo cáo sổ quỹ'],
    };
    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    const fileName = `BaoCaoSoQuy_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;
    FileSaver.saveAs(blob, fileName);
  }
}
