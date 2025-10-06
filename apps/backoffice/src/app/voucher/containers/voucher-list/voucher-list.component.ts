import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { VoucherService } from '@bo/core/services/data/voucher.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { CreateVoucherComponent } from '../create-voucher/create-voucher.component';
import { NzModalService } from 'ng-zorro-antd';
import { VoucherDetailComponent } from '../detail-voucher/voucher-detail.component';

@Component({
  selector: 'be-voucher-list',
  templateUrl: './voucher-list.component.html',
  styleUrls: ['./voucher-list.component.scss'],
})
export class VoucherListComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  page = 1;
  allColumns: ITableColumn[] = [];
  destroyed$ = new Subject<void>();
  selectedVouchers: IRowData[] = [];
  showSearchButton = false;

  filterForm: FormGroup;

  @ViewChild('renderCellAction', { static: true })
  renderCellAction: TemplateRef<ICellContext>;
  modal: any;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private voucherService: VoucherService,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    private modalService: NzModalService,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'Promotion - chính sách / Coupon / Voucher';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      code: [''],
      status: [''],
      discount_type: [''],
    });

    this.filterForm
      .get('code')
      .valueChanges.pipe(takeUntil(this.destroyed$))
      .subscribe(value => {
        this.page = 1;
        const filters = this.buildRequest();
        // this.updateCurrentLocation({
        //   queryParams: { ...filters, page: 1, pageSize: this.pageSize },
        // });
        this.getReportData(filters, 1);
      });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    const { page = 1, pageSize = 8 } = query || {};
    this.page = +page;
    this.pageSize = +pageSize;

    this.filterForm.patchValue({});
    const body = this.buildRequest();
    this.getReportData(body, this.page); // dùng this.page thay vì +page
  }

  brOnSameNavigation(): void {
    this.getReportData(undefined, this.page);
  }

  onFilterSubmit(): void {
    this.page = 1;
    const { code, ...filterOnly } = this.buildRequest();
    this.updateCurrentLocation({
      queryParams: { ...filterOnly, page: 1, pageSize: this.pageSize },
    });
  }

  gotoPage(page = 1): void {
    this.page = page;
    const filters = this.buildRequest();

    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { ...filters, page, pageSize: this.pageSize },
      queryParamsHandling: 'merge',
    });
  }

  getReportData(body?: any, page = 1): void {
    const req = body || this.buildRequest();
    this.getReport(req, page);
  }

  getReport(request: any, page: number = 1): void {
    this.isLoading = true;
    this.voucherService
      .getAll(request, page, this.pageSize)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(result => {
        if (result && Array.isArray(result.rows)) {
          this.rows = result.rows;
          this.numberOfRows =
            typeof result.total === 'number' ? result.total : 0;
          this.page = page;
        } else {
          this.rows = [];
          this.numberOfRows = 0;
        }
      });
  }

  onBatchDelete(): void {
    if (this.selectedVouchers.length === 0) return;

    const ids = this.selectedVouchers.map(v => v.id);
    this.voucherService.removeMany(ids).subscribe({
      next: () => {
        this.selectedVouchers = [];
        this.getReportData();
      },
    });
  }

  onCreate(): void {
    const modal = this.modalService.create({
      nzTitle: 'Tạo voucher mới',
      nzContent: CreateVoucherComponent,
      nzFooter: null,
      nzWidth: 720,
      nzComponentParams: {},
    });

    modal.afterClose.subscribe(result => {
      if (result === true) {
        this.getReportData();
      }
    });
  }

  buildRequest(): any {
    const { code, status, discount_type } = this.filterForm.value;
    return {
      ...(code ? { code } : {}),
      ...(status ? { status } : {}),
      ...(discount_type ? { discount_type } : {}),
    };
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return '#15803D';
      case 'expired':
        return '#374151';
      case 'cancelled':
        return '#B91C1C';
      case 'new':
        return '#A16207';
      default:
        return '#000';
    }
  }

  formatValue(row: IRowData): string {
    if (row.discount_value === 'Free Shipping') return 'Free Shipping';

    if (row.discount_type === 'percent') {
      return `${row.discount_value}%`;
    }

    if (row.discount_type === 'amount') {
      const formattedPrice = new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
      }).format(row.discount_value);

      return formattedPrice;
    }

    return '-';
  }

  isSelected(row: IRowData): boolean {
    return this.selectedVouchers.some(v => v.code === row.code);
  }

  toggleAllSelection(event: any): void {
    if (event.target.checked) {
      this.selectedVouchers = [...this.rows];
    } else {
      this.selectedVouchers = [];
    }
  }

  toggleSelection(row: IRowData): void {
    const index = this.selectedVouchers.findIndex(v => v.code === row.code);
    if (index >= 0) {
      this.selectedVouchers.splice(index, 1);
    } else {
      this.selectedVouchers.push(row);
    }
  }

  onActivate(row: IRowData): void {
    this.modalService.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có muốn chắc chắn kích hoạt voucher này?',
      nzOkText: 'Có',
      nzCancelText: 'Không',
      nzOnOk: () =>
        this.voucherService
          .updateVoucherStatus(row.id, { status: 'active' })
          .subscribe(() => this.getReportData()),
    });
  }

  onCancel(row: IRowData): void {
    this.modalService.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có muốn chắc chắn huỷ voucher này?',
      nzOkText: 'Có',
      nzCancelText: 'Không',
      nzOnOk: () =>
        this.voucherService
          .updateVoucherStatus(row.id, { status: 'cancelled' })
          .subscribe(() => this.getReportData()),
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'new':
        return 'Mới tạo';
      case 'active':
        return 'Kích hoạt';
      case 'cancelled':
        return 'Đã huỷ';
      case 'expired':
        return 'Hết hạn';
      default:
        return status || '-';
    }
  }

  onPageChange(page: number): void {
    this.page = page;
    this.getReportData(undefined, page);
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.page = 1;
    this.getReportData(undefined, 1);
  }

  openDetailModal(voucherId: string): void {
    this.voucherService.findOne(voucherId).subscribe(voucher => {
      this.modalService.create({
        nzTitle: 'Chi tiết Voucher',
        nzContent: VoucherDetailComponent,
        nzComponentParams: { voucher },
        nzFooter: null,
        nzWidth: 600,
      });
    });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'STT',
        key: 'index',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'Mã',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'Giá trị',
        key: 'discount_value',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'Ngày bắt đầu',
        key: 'start_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'Ngày kết thúc',
        key: 'expiry_on',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'Trạng thái',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'Hành động',
        key: '_id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellAction,
        defaultShow: true,
      },
    ];
  }
}
