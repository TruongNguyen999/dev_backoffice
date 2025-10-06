import { Component } from '@angular/core';
import { CompanyService } from '@bo/core/services/data/company.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { NzModalService } from 'ng-zorro-antd';

interface Brand {
  name: string;
  address: string;
  businessName: string;
  phone: string;
  subDomain: string;
  representative: string;
  status: string;
}

@Component({
  selector: 'app-brand-list',
  templateUrl: './brand-list.component.html',
  styleUrls: ['./brand-list.component.scss'],
})
export class BrandListComponent {
  // Biến truyền dữ liệu
  rows: Brand[] = [];
  isLoading = false;
  businessList: { id: string; name: string }[] = [];

  // Các biến để lọc và tìm kiếm
  searchKeyword = '';
  selectedBusiness: '';
  selectedStatus: '';

  // Các biến để phân trang
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  //Trạng thái hoạt động
  StatusList = [
    { value: true, name: 'Đang hoạt động' },
    { value: false, name: 'Ngừng hoạt động' },
  ];
  constructor(
    private siteGroupService: SiteGroupService,
    private companyService: CompanyService,
    private modal: NzModalService,
  ) { }

  ngOnInit(): void {
    this.loadSiteGroup();
    // this.loadBusinesses();
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadSiteGroup();
  }
  onFilterChange(): void {
    this.pageIndex = 1;
    this.loadSiteGroup();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadSiteGroup();
  }
  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadSiteGroup();
  }

  loadSiteGroup(): void {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
      search: this.searchKeyword,
      status: this.selectedStatus,
      company_id: currentUser.company_id
    };

    this.siteGroupService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id,
              name: item.name,
              subdomain: item.subdomain,
              company_name: item.company_name,
              address: item.address,
              businessName: item.businessName,
              phone: item.phone,
              subDomain: item.subDomain,
              representative: item.representative_name,
              status: item.active === true ? 'active' : 'inactive',
            };
          }),
        );

        this.rows = mappedRows;
        this.total = meta.total;
        this.pageIndex = meta.page;
        this.isLoading = false;
      },
    });
  }
  // loadBusinesses(): void {
  //   const requestBody = {};
  //   const queryParams: any = {};
  //   this.companyService.getAll(requestBody, queryParams).subscribe({
  //     next: async res => {
  //       const methods = res.rows || [];
  //       this.businessList = methods.map((item: any) => ({
  //         id: item.id,
  //         name: item.name,
  //       }));
  //     },
  //   });
  // }

  formatStatus(status: string): string {
    return status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động';
  }
}
