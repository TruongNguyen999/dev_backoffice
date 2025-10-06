import { Component } from '@angular/core';
import { CompanyService } from '@bo/core/services/data/company.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';

interface Sites {
  name: string;
  address: string;
  businessName: string;
  brandName: string;
  phone: string;
  subDomain: string;
  representative: string;
  status: string;
}

@Component({
  selector: 'app-sites-list',
  templateUrl: './sites-list.component.html',
  styleUrls: ['./sites-list.component.scss'],
})
export class SitesListComponent {
  // Biến truyền dữ liệu
  rows: Sites[] = [];
  isLoading = false;
  // businessList: { id: string; name: string }[] = [];
  brandList: { id: string; name: string }[] = [];

  // Các biến để lọc và tìm kiếm
  searchKeyword = '';
  selectedBusiness: '';
  selectedBrand: '';
  selectedStatus: '';

  // Các biến để phân trang
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  StatusList = [
    { value: 'true', name: 'Đang hoạt động' },
    { value: 'false', name: 'Ngừng hoạt động' },
  ];
  constructor(
    private siteService: SiteService,
    private companyService: CompanyService,
    private siteGroupService: SiteGroupService,
  ) { }
  ngOnInit(): void {
    this.loadSites();
    // this.loadBusinesses();
    this.loadBrands();
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadSites();
  }
  onFilterChange(): void {
    this.pageIndex = 1;
    this.loadSites();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadSites();
  }
  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadSites();
  }

  loadSites(): void {
    this.isLoading = true;
    const body = {
      limit: this.pageSize,
      page: this.pageIndex,
      search: this.searchKeyword.trim(),
    };
    this.siteService.getAllSite(body, true).subscribe({
      next: async res => {
        const methods = res.data.Sites || [];
        const meta = res.data.meta || { total: 0, page: this.pageIndex };
        // console.log('----------------------------- Loaded sites:', methods);
        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id,
              name: item.name,
              address: item.address,
              businessName: item.businessName,
              brandName: item.brandName,
              phone: item.contact_phone,
              subDomain: item.subdomain,
              representative: item.representative_name,
              status: item.active === true ? 'active' : 'inactive',
              active: item.active,
              site_group_name: item.groups ? item.groups.name : ""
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

  loadBrands(): void {
    const requestBody = {};
    const queryParams: any = {};
    this.siteGroupService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        this.brandList = methods.map((item: any) => ({
          id: item.id,
          name: item.name,
        }));
      },
    });
  }

  formatStatus(status: string): string {
    return status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động';
  }
}
