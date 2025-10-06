import { Component, OnInit } from '@angular/core';
import { Site, Employee } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { CompanyService } from '@bo/core/services/data/company.service';
import { HeaderService } from '@bo/core/services/header.service';
import { OrderService } from '@bo/core/services/data/order.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { formatDate } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';
import { FormBuilder, FormGroup } from '@angular/forms';

interface EcomSites {
  name: string;
  employee: string;
  status: string;
  posStatus: string;
  checked?: boolean;
  site_id: string;
  id_ecom: string;
}

interface CompanyInfo {
  name: string;
  address: string;
  contact_phone: string;
  contact_email: string;
  company_id: string;
  ecom_id: string;
  posStatus: string;
}

@Component({
  selector: 'app-sites-ecom',
  templateUrl: './sites-ecom.component.html',
  styleUrls: ['./sites-ecom.component.scss'],
})
export class SitesEcomComponent implements OnInit {
  filters = {
    name: '',
    code: '',
    syncDate: null,
  };
  loading = false;
  rows: EcomSites[] = [];
  filteredRows: EcomSites[] = [];
  siteList: Site[] = [];
  employeeList: { id: string; name: string }[] = [];
  selectedSiteId: string = '';
  selectedEmployeeId: string = '';
  products: any[] = [];
  filteredProducts: any[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';
  companyInfo: CompanyInfo | null = null;

  //
  editFormOfCompany!: FormGroup;
  editFormOfSites!: FormGroup;
  isCompanyModalVisible = false;
  isSiteModalVisible = false;
  editingCompanyInfo: any = null;
  editingSiteInfo: any = null;

  constructor(
    private siteService: SiteService,
    private companyService: CompanyService,
    private modal: NzModalService,
    private message: NzMessageService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.loadSites();
    this.loadCompanyInfo();
    this.editFormOfCompany = this.fb.group({
      ecom_id: [''],
    });
    this.editFormOfSites = this.fb.group({
      id_ecom: [''],
    });
  }

  loadCompanyInfo(): void {
    this.loading = true;
    this.siteService.getAll({}, { page: 1, limit: 1 }).subscribe({
      next: res => {
        const companyId =
          res.rows && res.rows.length > 0 ? res.rows[0].company_id : null;
        if (companyId) {
          this.companyService.findOne(companyId).subscribe({
            next: company => {
              console.log('dữ liệu công ty trả về:', company);
              if (company) {
                this.companyInfo = {
                  name: company.name || 'Không xác định',
                  address: company.address || 'Không có địa chỉ',
                  contact_phone:
                    company.contact_phone || 'Không có số điện thoại',
                  contact_email: company.contact_email || 'Không có email',
                  company_id: company.id || 'Không xác định',
                  ecom_id: company.ecom_id,
                  posStatus:
                    company.ecom_id &&
                      typeof company.ecom_id === 'number' &&
                      company.ecom_id !== 0
                      ? 'Đã đồng bộ'
                      : 'Chưa đồng bộ',
                };
              }
            },
          });
        }
      },
    });
  }

  copyToClipboard(text: string, label: string): void {
    if (text) {
      navigator.clipboard.writeText(text).then(() => {
        this.message.success(`Đã sao chép ID`);
      });
    } else {
      this.message.error(`${label} không tồn tại.`);
    }
  }

  onSiteChange(): void {
    if (this.selectedSiteId) {
      this.loadSites();
    } else {
      this.products = [];
      this.filteredProducts = [];
    }
  }

  loadSites(): void {
    this.loading = true;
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
        const employeeNameCache: { [id: string]: string } = {};
        const mappedRows = await Promise.all(
          methods.map(async (site: any) => {
            return {
              site_id: site.id,
              id_ecom: site.id_ecom,
              name: site.name,
              employee: "--",
              status: site.active == true ? 'Hoạt động' : 'Không hoạt động',
              posStatus:
                typeof site.id_ecom === 'number' && site.id_ecom !== 0
                  ? 'Đã đồng bộ'
                  : 'Chưa đồng bộ',
            };
          }),
        );

        this.rows = mappedRows;
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
        this.loading = false;
      },
    });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadSites();
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadSites();
  }

  reload(): void {
    this.filters = { name: '', code: '', syncDate: null };
    this.loadSites();
  }

  onEditCompany(company: any): void {
    this.editingCompanyInfo = company;
    this.editFormOfCompany.patchValue({ ecom_id: company.ecom_id || '' });
    this.isCompanyModalVisible = true;
  }
  onEdit(row: any): void {
    this.editingSiteInfo = row;
    this.editFormOfSites.patchValue({ id_ecom: row.id_ecom || '' });
    this.isSiteModalVisible = true;
  }

  handleCompanyModalOk(): void {
    const id = this.companyInfo.company_id;
    const ecom_id = Number(this.editFormOfCompany.value.ecom_id);
    if (id && ecom_id !== undefined) {
      this.companyService.update(id, { ecom_id }).subscribe({
        next: res => {
          this.message.success('Cập nhật ID ECOM công ty thành công.');
          this.loadCompanyInfo();
          this.isCompanyModalVisible = false;
        },
        error: () => this.message.error('Cập nhật thất bại'),
      });
    }
  }
  handleSiteModalOk(): void {
    const id = this.editingSiteInfo && this.editingSiteInfo.site_id;
    const name = this.editingSiteInfo && this.editingSiteInfo.name;
    const status = this.editingSiteInfo && this.editingSiteInfo.status;
    const id_ecom_raw =
      this.editFormOfSites.value && this.editFormOfSites.value.id_ecom;
    const id_ecom = Number(id_ecom_raw);

    if (!id || !name || isNaN(id_ecom)) {
      this.message.error(
        'Thiếu thông tin bắt buộc (ID, name hoặc id_ecom không hợp lệ)',
      );
      return;
    }

    if (status === 'Không hoạt động') {
      this.message.error(
        'Không thể đồng bộ vì chi nhánh đang ở trạng thái không hoạt động.',
      );
      return;
    }

    const payload = {
      name: name,
      id_ecom: id_ecom,
    };

    this.siteService.update(id, payload).subscribe({
      next: () => {
        this.message.success('Cập nhật ID ECOM chi nhánh thành công.');
        this.loadSites();
        this.isSiteModalVisible = false;
      },
      error: () => this.message.error('Cập nhật thất bại'),
    });
  }

  handleModalCancel(): void {
    this.isCompanyModalVisible = false;
    this.isSiteModalVisible = false;
  }
}
