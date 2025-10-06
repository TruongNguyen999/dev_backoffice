import { Component } from '@angular/core';
import { BusinessTypeOptions } from '@bepos/models-v1';
import { CompanyService } from '@bo/core/services/data/company.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';

interface Business {
  email: string;
  phone: string;
  name: string;
  address: string;
  subDomain: string;
  industry: string;
  status: string;
}

@Component({
  selector: 'app-business-table',
  templateUrl: './business-list.component.html',
  styleUrls: ['./business-list.component.scss'],
})
export class BusinessListComponent {
  // Biến truyền dữ liệu
  rows: Business[] = [];
  isLoading = false;

  // Các biến để lọc và tìm kiếm
  searchKeyword = '';
  selectedIndustry: '';
  selectedStatus: '';

  // modal
  isModalVisible = false;
  selectedBusiness: Business | null = null;

  // Các biến để phân trang
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  // lĩnh vực kinh doanh
  IndustryList = [
    { value: 'retail', name: 'Bán lẻ' },
    { value: 'f&b', name: 'F&B' },
    { value: 'pharmacy', name: 'Hiệu thuốc' },
    { value: 'spa', name: 'Spa' },
  ];

  // trạng thái hoạt động
  StatusList = [
    { value: 'true', name: 'Đang hoạt động' },
    { value: 'false', name: 'Ngừng hoạt động' },
  ];
  constructor(
    private companyService: CompanyService,
    private message: NzMessageService,
    private modal: NzModalService
  ) { }

  ngOnInit(): void {
    this.loadBusinesses();
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadBusinesses();
  }
  onFilterChange(): void {
    this.pageIndex = 1;
    this.loadBusinesses();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadBusinesses();
  }
  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadBusinesses();
  }
  loadBusinesses(): void {
    this.isLoading = true;
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    if (this.selectedIndustry !== '') {
      queryParams.industry = this.selectedIndustry;
    }
    if (this.selectedStatus != '') {
      queryParams.status = this.selectedStatus;
    }
    this.companyService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            return {
              id: item.id,
              email: item.contact_email != null ? item.contact_email : item.name,
              phone: item.contact_phone,
              name: item.name,
              address: item.address,
              subDomain: item.subdomain,
              industry: item.industry,
              status: item.active === true ? 'active' : 'inactive',
              tax_setting: item.tax_setting,
              business_type: item.business_type ? BusinessTypeOptions.getLabel(item.business_type) : '',
              active: item.active,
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

  // Modal detail
  showBusinessDetails(business: Business) {
    this.selectedBusiness = {
      email: '',
      phone: '',
      name: '',
      address: '',
      subDomain: '',
      industry: '',
      status: '',
      ...business
    };
    this.isModalVisible = true;
  }

  handleModalCancel() {
    this.isModalVisible = false;
    this.selectedBusiness = null;
  }
  // end modal detail

  updateStatus(business: any): void {
    const newStatus = !business.active;
    const businessId = business.id;

    this.modal.confirm({
      nzTitle: 'Đổi trạng thái hoạt động?',
      nzContent: 'Bạn có chắc chắn muốn đổi trạng thái không?',
      nzOkText: 'Đồng ý',
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isLoading = true;
        this.companyService.updateWithColumn(businessId, { active: newStatus }).subscribe({
          next: () => {
            this.message.success('Cập nhật trạng thái hoạt động thành công!');
            this.loadBusinesses();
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
