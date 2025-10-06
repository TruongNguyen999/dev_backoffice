import { Component } from '@angular/core';
import { CompanyService } from '@bo/core/services/data/company.service';
import { SiteGroupService } from '@bo/core/services/data/site-group.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';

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
  selector: 'app-brand-table',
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
    { value: 'true', name: 'Đang hoạt động' },
    { value: 'false', name: 'Ngừng hoạt động' },
  ];
  constructor(
    private siteGroupService: SiteGroupService,
    private companyService: CompanyService,
    private modal: NzModalService,
    private message: NzMessageService,
  ) { }

  ngOnInit(): void {
    this.loadSiteGroup();
    this.loadBusinesses();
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
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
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
              address: item.address,
              businessName: item.company_name,
              phone: item.phone,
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

  formatStatus(status: string): string {
    return status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động';
  }

  updateStatus(siteGroup: any): void {
    const newStatus = !siteGroup.active;
    const siteGroupId = siteGroup.id;

    this.modal.confirm({
      nzTitle: 'Đổi trạng thái hoạt động?',
      nzContent: 'Bạn có chắc chắn muốn đổi trạng thái không?',
      nzOkText: 'Đồng ý',
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isLoading = true;
        this.siteGroupService.updateWithColumn(siteGroupId, { active: newStatus }).subscribe({
          next: () => {
            this.message.success('Cập nhật trạng thái hoạt động thành công!');
            this.loadSiteGroup();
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
