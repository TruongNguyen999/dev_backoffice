import { Component } from '@angular/core';
import { CompanyService } from '@bo/core/services/data/company.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';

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
  selector: 'app-sites-table',
  templateUrl: './sites-list.component.html',
  styleUrls: ['./sites-list.component.scss'],
})
export class SitesListComponent {
  // Biến truyền dữ liệu
  rows: Sites[] = [];
  isLoading = false;
  businessList: { id: string; name: string }[] = [];
  brandList: { id: string; name: string }[] = [];

  isModalVisible = false;
  selectedSite: any = null;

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
    private message: NzMessageService,
    private modal: NzModalService,
  ) { }
  ngOnInit(): void {
    this.loadSites();
    this.loadBusinesses();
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
      isGetAll: true,
    };
    this.siteService.getAllSite(body, true).subscribe({
      next: async res => {
        const methods = res.data.Sites || [];
        const meta = res.data.meta || { total: 0, page: this.pageIndex };

        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id,
              name: item.name,
              address: item.address,
              businessName: item.company_name,
              brandName: item.groups ? item.groups.name : '',
              phone: item.contact_phone,
              subDomain: item.subdomain,
              representative: item.representative_name,
              status: item.active === true ? 'active' : 'inactive',
              active: item.active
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
  loadBusinesses(): void {
    const requestBody = {};
    const queryParams: any = {};
    this.companyService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        this.businessList = methods.map((item: any) => ({
          id: item.id,
          name: item.name,
        }));
      },
    });
  }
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

  showSiteDetails(site: any) {
    this.selectedSite = { ...site };
    this.isModalVisible = true;
  }

  handleModalCancel() {
    this.isModalVisible = false;
    this.selectedSite = null;
  }

  updateStatus(site: any): void {
    const newStatus = !site.active;
    const siteId = site.id;

    this.modal.confirm({
      nzTitle: 'Đổi trạng thái hoạt động?',
      nzContent: 'Bạn có chắc chắn muốn đổi trạng thái không?',
      nzOkText: 'Đồng ý',
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isLoading = true;
        this.siteService.updateStatus(siteId, { active: newStatus }).subscribe({
          next: () => {
            this.message.success('Cập nhật trạng thái hoạt động thành công!');
            this.loadSites();
            this.isLoading = false;
          },
          error: (error) => {
            this.message.error('Đã có lỗi xảy ra: ', error);
            this.isLoading = false;
          }
        });
      }
    });
  }
}
