import { Component, OnInit } from '@angular/core';
import { PaymentMethodService } from '@bo/core/services/data/payment-method.service';
import { HeaderService } from '@bo/core/services/header.service';
import { NzMessageService, NzModalRef, NzModalService } from 'ng-zorro-antd';
import { PaymentMethodCreateComponent } from '../create/payment-method-create.component';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { Site } from '@bepos/models-v1';
import { PaymentMethodUpdateComponent } from '../update/payment-method-update.component';

interface PaymentMethod {
  logoUrl: string;
  name: string;
  type: string;
  typeLabel: string;
  description: string;
  active: boolean;
  branches: string[];
  checked?: boolean;
}

@Component({
  selector: 'app-payment-method-list',
  templateUrl: './payment-method-list.component.html',
  styleUrls: ['./payment-method-list.component.scss'],
})
export class PaymentMethodListComponent implements OnInit {
  rows: PaymentMethod[] = [];
  searchKeyword = '';
  filteredRows: PaymentMethod[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  siteList: Site[] = [];
  selectedSites: string[] = [];
  selectedType = 'all';
  selectedStatus = 'all';
  allChecked = false;

  constructor(
    private paymentMethodService: PaymentMethodService,
    private header: HeaderService,
    private modal: NzModalService,
    // private siteService: SiteService,
    private message: NzMessageService,
  ) { }

  filterRows(): void {
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (!keyword) {
      this.filteredRows = this.rows;
      return;
    }

    this.filteredRows = this.rows.filter(method =>
      method.name.toLowerCase().includes(keyword),
    );
  }
  onFilterChange(): void {
    this.pageIndex = 1;
    this.loadPaymentMethods();
  }
  ngOnInit(): void {
    this.header.title = 'Promotion - chính sách / Coupon / Voucher';
    this.loadPaymentMethods();
    // this.loadSites();
  }

  // loadSites() {
  //   const body = {
  //     limit: 1000, // hoặc tuỳ theo nhu cầu
  //     page: 1,
  //     search: '',
  //   };
  //   this.siteService.getAllSite(body).subscribe(res => {
  //     this.siteList = res.data.Sites || [];
  //   });
  // }

  reloadList(): void {
    this.loadPaymentMethods();
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadPaymentMethods();
  }
  onClearFilters(): void {
    this.searchKeyword = '';
    this.selectedSites = [];
    this.selectedType = 'all';
    this.selectedStatus = 'all';
    this.pageIndex = 1;
    this.loadPaymentMethods();
  }

  loadPaymentMethods(): void {
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    if (this.selectedType !== 'all') {
      queryParams.type = this.selectedType;
    }
    if (this.selectedStatus !== 'all') {
      queryParams.active = this.selectedStatus === 'true';
    }
    this.paymentMethodService.getAll(requestBody, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        // Xử lý lấy thông tin site cho mỗi phương thức
        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            // const siteNames: string[] = [];

            // if (Array.isArray(item.applicable_sites)) {
            //   for (const siteId of item.applicable_sites) {
            //     try {
            //       const res = await this.siteService
            //         .getSiteDetail<any>(siteId)
            //         .toPromise();
            //       if (res && res.data && res.data.Site && res.data.Site.name) {
            //         siteNames.push(res.data.Site.name);
            //       }
            //     } catch (err) {
            //       console.warn(`⚠️ Không lấy được site với ID: ${siteId}`, err);
            //     }
            //   }
            // }

            return {
              id: item.id,
              logoUrl: 'assets/img/' + (item.image || 'default.png'),
              name: item.name,
              type: item.type,
              typeLabel:
                item.type === 'system'
                  ? 'Hệ thống'
                  : item.type === 'integrated'
                    ? 'Tích hợp'
                    : item.type === 'electronic'
                      ? 'Điện tử'
                      : 'Tuỳ biến',
              description: item.notes || 'Không có mô tả',
              active: item.active,
              branches: [],//siteNames,
            };
          }),
        );

        this.rows = mappedRows;
        this.filteredRows = [...mappedRows];
        this.total = meta.total;
        this.pageIndex = meta.page;
      },
    });
  }
  onCheckAllChange(value: boolean): void {
    this.filteredRows.forEach(row => (row.checked = value));
  }
  onItemChecked(row: any): void {
    const allChecked =
      this.filteredRows.length > 0 && this.filteredRows.every(r => r.checked);
    this.allChecked = allChecked;
  }
  getSelectedItems(): any[] {
    return this.filteredRows.filter(row => row.checked);
  }
  onDeleteSelected(): void {
    const selected = this.getSelectedItems();
    const ids = selected.map(item => item.id);

    this.modal.confirm({
      nzTitle: 'Bạn có chắc chắn muốn xoá?',
      nzContent: `Xoá ${ids.length} phương thức thanh toán đã chọn?`,
      nzOkType: 'danger',
      nzOkText: 'Xoá',
      nzCancelText: 'Huỷ',
      nzOnOk: () => {
        this.paymentMethodService.removeMany(ids).subscribe({
          next: res => {
            this.message.success('Xoá thành công');
            this.reloadList();
          },
        });
      },
    });
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadPaymentMethods();
  }
  openCreateModal(): void {
    const modalRef = this.modal.create({
      nzTitle: 'Thêm phương thức thanh toán',
      nzContent: PaymentMethodCreateComponent,
      nzFooter: null,
      nzWidth: 600,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.reloadList();
      }
    });
  }
  onEdit(row: any): void {
    const modalRef = this.modal.create({
      nzTitle: 'Chỉnh sửa phương thức',
      nzContent: PaymentMethodUpdateComponent,
      nzWidth: 600,
      nzComponentParams: {
        paymentMethodId: row.id,
      },
      nzFooter: null,
    });
    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        this.reloadList();
      }
    });
  }
}
