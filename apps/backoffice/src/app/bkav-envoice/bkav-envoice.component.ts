import { Component, OnInit } from '@angular/core';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { Employee, Site, SiteHierarchy } from '@bepos/models-v1';
import { EmployeeService } from '@bo/core/services/data/employee.service';
import { OrderService } from '@bo/core/services/data/order.service';
import { BkavEnvoiceService } from '@bo/core/services/data/bkav-envoice.service';
import { HeaderService } from '@bo/core/services/header.service';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { DetailBkavEnvoiceComponent } from './containers/detail-bkav-envoice/detail-bkav-envoice.component';
import { CompanyService } from '@bo/core/services/data/company.service';

interface OrderData {
  id: string;
  code: string;
  employee: string;
  branch: string;
  total: string;
  date: string;
  invoiceStatus: string;
  checked?: boolean;
}

@Component({
  selector: 'app-bkav-envoice',
  templateUrl: './bkav-envoice.component.html',
  styleUrls: ['./bkav-envoice.component.scss'],
})
export class BkavEnvoiceComponent implements OnInit {
  orderCode: string = '';
  selectedOrders: OrderData[] = [];
  selectedBranchId: string = undefined;
  selectedEmployeeId: string = undefined;
  employeeList: { id: string; name: string }[] = [];
  branchList: { id: string; name: string }[] = [];
  pagedOrders: OrderData[] = [];
  detailModalVisible = false;
  selectedOrderDetail: any = null;
  sendInvoiceModalVisible = false;
  sendInvoiceForm = {
    email: '',
    phone: '',
  };

  //truyền dữ liệu
  rows: OrderData[] = [];
  filteredRows: OrderData[] = [];
  // phân trang, tìm kiếm, lọc
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';
  selectedEmployee: string = '';
  selectedBranch: string = '';
  selectedOrderKind: 'sale';
  selectedExcludeStatus: 'draft';
  selectedCustomerType: '';
  selectedStatus: '';
  selectIssueInvoiceStatus: '';
  selectPaymentMethod: '';

  bkavModalVisible = false;
  orders: OrderData[] = [];
  filteredOrders: OrderData[] = [];
  exportInvoiceModalVisible = false;
  exportInvoiceForm = {
    customerType: 'personal',
    customerName: '',
    companyName: '',
    taxCode: '',
    address: '',
    contactPerson: '',
    receiveMethod: 'email',
    email: '',
    phone: '',
    paymentMethod: 'cash',
    CCCD: '',
    issueAfterComplete: true,
  };

  constructor(
    private header: HeaderService,
    private siteService: SiteService,
    private employeeService: EmployeeService,
    private orderService: OrderService,
    private bkavEnvoiceService: BkavEnvoiceService,
    private companyService: CompanyService,
    private modal: NzModalService,
    private message: NzMessageService,
  ) { }
  ngOnInit(): void {
    this.header.title =
      'Cấu hình hệ thống / Công cụ quản trị / Hóa đơn điện tử';
    this.loadBranches();
    this.loadEmployees();
    this.loadBkavMerchantInfo();
    this.loadOrders();
  }
  bkavConfig = {
    taxCode: '',
    storeName: '',
    address: '',
    series: '',
  };

  /**  selectedOrderKind: 'all';
  selectedExcludeStatus: 'all';
  selectedCustomerType: 'all';
  selectedStatus: 'all';
  selectIssueInvoiceStatus: 'all';
  selectPaymentMethod: 'all'; */
  loadOrders(): void {
    console.log('Loading orders with selectedBranchId:', this.selectedBranchId);
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    if (this.selectedEmployeeId !== '') {
      queryParams.employeeId = this.selectedEmployeeId;
    }
    if (this.selectedOrderKind == 'sale') {
      queryParams.orderKind = this.selectedOrderKind;
    }
    if (this.selectedExcludeStatus == 'draft') {
      queryParams.excludeStatus = this.selectedExcludeStatus;
    }
    if (this.selectedCustomerType !== '') {
      queryParams.customerType = this.selectedCustomerType;
    }
    if (this.selectedStatus !== '') {
      queryParams.status = this.selectedStatus;
    }
    if (this.selectIssueInvoiceStatus !== '') {
      queryParams.issueInvoiceStatus = this.selectIssueInvoiceStatus;
    }
    if (this.selectPaymentMethod !== '') {
      queryParams.paymentMethod = this.selectPaymentMethod;
    }
    const branchId = this.selectedBranchId ? this.selectedBranchId : '';

    this.orderService.getAll(requestBody, branchId, queryParams).subscribe({
      next: async res => {
        console.log('API response full:', res);
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };
        const mappedRows = await Promise.all(
          methods.map(async (order: any) => {
            return {
              id: order.id,
              code: order.order_no,
              employee: this.getEmployeeName(order.created_by_employee_id),
              branch: this.getBranchName(order.site_id),
              total:
                typeof order.subtotal === 'number'
                  ? order.subtotal.toLocaleString('vi-VN') + 'đ'
                  : '0đ',
              date: order.modified_at ? order.modified_at.substring(0, 10) : '',
              invoiceStatus:
                order.issue_invoice_result == null
                  ? 'Chưa xuất'
                  : order.issue_invoice_result.success === true
                    ? 'Đã xuất'
                    : 'Xuất chưa thành công',
            };
          }),
        );
        this.rows = mappedRows;
        console.log('Rows updated:', this.rows);
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
      },
    });
  }

  loadBkavMerchantInfo(): void {
    this.companyService.getConfigBkavFromCurrentUser().subscribe({
      next: async company => {
        // console.log('-----------company ', company);
        const taxCode = company.e_invoice_config.tax_code || '';
        this.bkavConfig.taxCode = taxCode;

        if (taxCode) {
          this.bkavEnvoiceService.merchantInfo(taxCode).subscribe({
            next: async res => {
              console.log('Response :', res);
              this.bkavConfig.storeName = res.storeName || '';
              this.bkavConfig.address = res.address || '';
              this.bkavConfig.series = company.e_invoice_config.serial_no || '';
            },
            error: () => {
              this.message.warning(
                'Không lấy được thông tin đơn vị bán hàng từ BKAV',
              );
            },
          });
        }
      },
      error: () => {
        this.message.error('Không lấy được thông tin công ty hiện tại');
      },
    });
  }

  openBkavModal(): void {
    this.bkavModalVisible = true;
  }

  closeBkavModal(): void {
    this.bkavModalVisible = false;
  }

  handleSaveBkavConfig(data: any): void {
    console.log('Lưu thông tin cấu hình BKAV:', data);
    this.closeBkavModal();
  }
  getEmployeeName(employeeId: string): string {
    return this.employeeList.find(e => e.id === employeeId).name;
  }

  getBranchName(siteId: string): string {
    return this.branchList.find(s => s.id === siteId).name;
  }

  loadBranches(): void {
    const request = {
      search_text: '',
      type: '',
      channels: [],
    };
    this.siteService.getAllSite(request, true).subscribe({
      next: res => {
        const sites: Site[] = res.data.Sites || [];
        this.branchList = sites.map(site => ({
          id: site.id,
          name: site.name,
        }));
      },
    });
  }

  loadEmployees(): void {
    const body = {
      search_text: '',
      page: 1,
      limit: 1000,
    };

    this.employeeService.getAllEmployees(body, true).subscribe({
      next: res => {
        const employees: Employee[] = res.data.Employees || [];

        this.employeeList = employees.map(emp => ({
          id: emp.id,
          name: [emp.first_name, emp.mid_name, emp.last_name]
            .filter(Boolean)
            .join(' '),
        }));
      },
    });
  }

  viewOrderDetail(order: OrderData): void {
    let branchId = '';
    let employeeId = '';
    if (this.selectedBranchId != undefined) {
      branchId = this.selectedBranchId;
    }
    if (this.selectedEmployeeId != undefined) {
      employeeId = this.selectedEmployeeId;
    }
    this.orderService.findOneOrder(order.id, branchId, employeeId).subscribe({
      next: res => {
        if (res && res.data && res.data.Order) {
          this.selectedOrderDetail = res.data.Order;
          this.detailModalVisible = true;
        } else {
          this.selectedOrderDetail = null;
        }
      },
    });
  }

  toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.filteredOrders.forEach(order => (order.checked = checked));
    this.updateSelected();
  }

  updateSelected(): void {
    this.selectedOrders = this.filteredOrders.filter(order => order.checked);
  }

  sendInvoiceEmail(order: any): void {
    this.selectedOrderDetail = order; // đảm bảo modal đang mở đúng đơn
    this.sendInvoiceForm = {
      email: order.issue_invoice_info.email || '',
      phone: order.issue_invoice_info.phone || '',
    };
    this.sendInvoiceModalVisible = true;
    setTimeout(() => {
      this.detailModalVisible = false;
    }, 100);
  }
  confirmSendInvoice(): void {
    const email = this.sendInvoiceForm.email;
    const phone = this.sendInvoiceForm.phone;

    const invoiceGUID =
      this.selectedOrderDetail.issue_invoice_result &&
      this.selectedOrderDetail.issue_invoice_result.Object &&
      this.selectedOrderDetail.issue_invoice_result.Object[0] &&
      this.selectedOrderDetail.issue_invoice_result.Object[0].InvoiceGUID;
    this.bkavEnvoiceService
      .sendInvoiceEmail(invoiceGUID, email, phone)
      .subscribe({
        next: res => {
          this.sendInvoiceModalVisible = false;
          setTimeout(() => (this.detailModalVisible = true), 100);
        },
      });
  }

  openInvoiceLink(): void {
    const mtc = this.selectedOrderDetail.issue_invoice_result.lookupCode;

    if (mtc) {
      const url = `https://demo.ehoadon.vn/TCHD?MTC=${mtc}`;
      console.log('url', url);
      window.open(url, '_blank');
    } else {
      alert('Không tìm thấy MTC để mở hóa đơn.');
    }
  }

  openExportInvoiceModal(): void {
    this.exportInvoiceForm = {
      customerType: 'personal',
      customerName: '',
      companyName: '',
      taxCode: '',
      address: '',
      contactPerson: '',
      receiveMethod: 'email',
      email: '',
      phone: '',
      paymentMethod: 'cash',
      CCCD: '',
      issueAfterComplete: true,
    };
    this.exportInvoiceModalVisible = true;
    setTimeout(() => (this.detailModalVisible = false), 100);
  }

  submitExportInvoice(): void {
    if (!this.selectedOrderDetail || !this.selectedOrderDetail.id) {
      this.message.error('Không tìm thấy ID đơn hàng');
      return;
    }

    const form = this.exportInvoiceForm;
    const customerType = form.customerType;

    // Regex validation helpers
    const isValidEmail = function (email: string): boolean {
      return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test((email || '').trim());
    };

    const isValidTaxCode = function (tax: string): boolean {
      return /^\d{10}(-\d{3})?$/.test((tax || '').trim());
    };

    const isValidPhone = function (phone: string): boolean {
      return /^(0|\+84)[1-9][0-9]{8}$/.test((phone || '').trim());
    };

    const isValidCCCD = function (cccd: string): boolean {
      return /^\d{12}$/.test((cccd || '').trim());
    };

    let payload: any;

    // CASE 1: visitor
    if (customerType === 'visitor') {
      payload = {
        customer_type: customerType,
        customer_name: 'Khách hàng không lấy hóa đơn',
        receive_method: '',
        issue_after_complete: true,
      };
    }

    // CASE 2: business
    else if (customerType === 'business') {
      const companyName = form.companyName || '';
      const customerName = form.customerName || '';
      const taxCode = form.taxCode || '';
      const phone = form.phone || '';
      const email = form.email || '';
      const address = form.address || '';
      const receiveMethod = form.receiveMethod || '';
      if (!taxCode.trim() || !isValidTaxCode(taxCode)) {
        this.message.error('Mã số thuế không hợp lệ');
        return;
      }
      if (!companyName.trim()) {
        this.message.error('Vui lòng nhập tên doanh nghiệp');
        return;
      }
      if (!customerName.trim()) {
        this.message.error('Vui lòng nhập tên người mua hàng');
        return;
      }
      if (!phone.trim() || !isValidPhone(phone)) {
        this.message.error('Số điện thoại không hợp lệ');
        return;
      }
      if (!email.trim() || !isValidEmail(email)) {
        this.message.error('Email không hợp lệ');
        return;
      }
      if (!address.trim()) {
        this.message.error('Vui lòng nhập địa chỉ');
        return;
      }

      payload = {
        customer_type: customerType,
        company_name: companyName.trim(),
        customer_name: customerName.trim(),
        tax_code: taxCode.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        receive_method: receiveMethod,
        issue_after_complete: true,
      };
    }

    // CASE 3: others
    else {
      const customerName = form.customerName || '';
      const taxCode = form.taxCode || '';
      const phone = form.phone || '';
      const email = form.email || '';
      const cccd = form.CCCD || '';
      const address = form.address || '';
      const receiveMethod = form.receiveMethod || '';

      if (!customerName.trim()) {
        this.message.error('Vui lòng nhập tên khách hàng');
        return;
      }

      if (!phone.trim()) {
        this.message.error('Vui lòng nhập số điện thoại');
        return;
      }

      if (!isValidPhone(phone)) {
        this.message.error('Số điện thoại không hợp lệ');
        return;
      }

      if (!email.trim()) {
        this.message.error('Vui lòng nhập email');
        return;
      }

      if (!isValidEmail(email)) {
        this.message.error('Email không hợp lệ');
        return;
      }

      if (taxCode.trim() && !isValidTaxCode(taxCode)) {
        this.message.error('Mã số thuế không hợp lệ');
        return;
      }

      if (cccd.trim() && !isValidCCCD(cccd)) {
        this.message.error('CCCD không hợp lệ (phải đủ 12 chữ số)');
        return;
      }

      payload = {
        customer_type: customerType,
        customer_name: customerName.trim(),
        tax_code: taxCode.trim(),
        phone: phone.trim(),
        email: email.trim(),
        cccd: cccd.trim(),
        address: address.trim(),
        receive_method: receiveMethod,
        issue_after_complete: true,
      };
    }

    this.bkavEnvoiceService
      .createBkav(this.selectedOrderDetail.id, payload)
      .subscribe({
        next: res => {
          if (res.error === 0) {
            this.message.success('Xuất hoá đơn điện tử thành công!');
            this.exportInvoiceModalVisible = false;
            this.loadOrders();
          } else {
            console.warn('Lỗi từ BKAV:', res);
            this.message.error(res.msg);
          }
        },
        error: err => {
          this.message.error('Đã xảy ra lỗi khi gọi API xuất hóa đơn.');
          console.error(err);
        },
      });
  }

  onFilterChange(): void {
    console.log('Lọc với branch:', this.selectedBranchId);
    this.pageIndex = 1;
    this.loadOrders();
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadOrders();
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadOrders();
  }
  onClearFilters(): void {
    this.searchKeyword = '';
    this.selectedCustomerType = undefined;
    this.selectedStatus = undefined;
    this.selectIssueInvoiceStatus = undefined;
    this.selectPaymentMethod = undefined;
    this.selectedBranchId = undefined;
    this.selectedEmployeeId = undefined;
    this.pageIndex = 1;
    this.loadOrders();
  }
  openCreateModal(): void {
    const modalRef = this.modal.create({
      nzTitle: 'Thiết lập hoá đơn điện tử',
      nzContent: DetailBkavEnvoiceComponent,
      nzFooter: null,
      nzWidth: 600,
    });
  }
  handleCancel(): void {
    this.exportInvoiceModalVisible = false;
    this.detailModalVisible = true;
  }
}
