import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CAMPAIGN_TYPES, PROMOTION_STATUS } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { TaxService } from '@bo/core/services/data/tax.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-tax-list',
  templateUrl: './tax-list.component.html',
  styleUrls: ['./tax-list.component.scss'],
})
export class TaxListComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  // Enum trạng thái và loại chiến dịch
  PROMOTION_STATUS = PROMOTION_STATUS;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;

  // Dữ liệu bảng và phân trang
  rows: IRowData[] = []; // Danh sách thuế
  rowTotal: IRowData; // Tổng số bản ghi (chưa dùng)
  numberOfRows = 0; // Tổng số bản ghi
  pageSize = 10; // Số bản ghi mỗi trang
  isLoading = false; // Trạng thái tải
  isExporting = false; // Trạng thái xuất dữ liệu
  readonly reportId = 'tax-list'; // ID báo cáo
  page = 1; // Trang hiện tại

  allColumns: ITableColumn[] = []; // Cột bảng
  destroyed$ = new Subject<void>(); // Quản lý vòng đời
  filterForm: FormGroup; // Form lọc

  // Template cột
  @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;
  @ViewChild('renderTypeTmpl', { static: true }) renderTypeTmpl: TemplateRef<ICellContext>;
  @ViewChild('renderSummary', { static: true }) renderSummary: TemplateRef<ICellContext>;
  @ViewChild('renderLevel', { static: true }) renderLevel: TemplateRef<ICellContext>;
  @ViewChild('renderCellIcons', { static: true }) renderCellIcons: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService, // Dịch vụ tiêu đề
    private fb: FormBuilder, // Tạo form
    private taxService: TaxService, // Dịch vụ thuế
    private employeeService: EmployeeService, // Dịch vụ nhân viên
    private appContext: AppContext, // Bối cảnh ứng dụng
    private transloco: TranslocoService, // Dịch đa ngôn ngữ
    private modal: NzModalService, // Hiển thị modal
    activatedRoute: ActivatedRoute, // Đọc query params
    location: Location, // Quản lý URL
    router: Router, // Điều hướng
    private message: NzMessageService,
  ) {
    super(router, activatedRoute, location);
  }

  // Khởi tạo component
  brOnInit() {
    this.header.title = 'tax.title'; // Đặt tiêu đề
    this.allColumns = this.getAllColumns(); // Lấy cột bảng
    this.filterForm = this.fb.group({
      search: [''], // Tìm kiếm
      ui_mode: ['backoffice'], // Chế độ giao diện
      page: ['1'], // Trang
      limit: ['10'], // Số bản ghi mỗi trang
    });
    const body = this.buildRequest();
    this.getReportData(body, this.page);
  }

  // Xử lý query params từ URL
  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = '1', limit = '10', search } = query;
    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page) || 1;
    limit = stringToNumber(limit) || 10;

    const pendingValue = {
      search: search || '',
      page: page.toString(),
      limit: limit.toString(),
    };
    this.filterForm.patchValue(pendingValue);
    this.page = page;
    this.pageSize = limit;
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  // Xử lý điều hướng giống nhau
  brOnSameNavigation(): void {
    const body = this.buildRequest();
    this.getReportData(body, this.page);
  }

  // Lấy dữ liệu báo cáo
  getReportData(body?: any, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  // Gọi API lấy danh sách thuế
  getReport(request: any, page = 1) {
    this.isLoading = true;
    this.taxService
      .getTaxs({ ...request, page, limit: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe(
        (res) => {
          if (res && res.data) {
            const { Taxs = [], meta = {} } = res.data; // Sửa: dùng taxes thay vì Taxs
            this.rows = Taxs;
            this.pageSize = meta.limit || this.pageSize;
            this.numberOfRows = meta.total || 0; // Sửa: dùng total thay vì totalPages
            this.page = meta.page || page;
          }
        },
        (error) => {
          // this.modal.error({
          //   nzTitle: this.transloco.translate('errors.tax_load_failed'),
          //   nzContent: error.msg || error.message || 'Lỗi không xác định',
          // });
          // this.message.error(error.msg || error.message || 'Lỗi không xác định');
        }
      );
  }

  // Hủy component
  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  // Gửi form lọc
  onSubmit() {
    const body = this.buildRequest();
    this.updateLocationAndState({ ...body, page: 1 });
  }

  // Chuyển trang
  gotoPage(page = 1) {
    const body = this.buildRequest();
    this.updateLocationAndState({ ...body, page });
  }

  // Cập nhật URL và trạng thái
  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, ['search', 'page', 'limit', 'ui_mode']);
    this.updateCurrentLocation({ queryParams: query });
  }

  // Tạo yêu cầu API từ form
  buildRequest(formValue?: any): any {
    const value = formValue || this.filterForm.getRawValue();
    const { search, ui_mode, page, limit } = value;
    return {
      search: search || null,
      ui_mode: ui_mode || 'backoffice',
      page: page || '1',
      limit: limit || '10',
    };
  }

  // Định nghĩa cột bảng
  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'Tên',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderSummary,
        defaultShow: true,
      },
      {
        title: 'Giá trị thuế',
        key: 'value',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'Trạng thái hoạt động',
        key: 'active',
        templateRef: this.renderCellStatus,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'Hành động',
        key: 'actions',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellIcons,
        defaultShow: true,
      },
    ];
  }

  // Xóa thuế
  onDelete(id: string) {
    console.log('Xóa thuế với ID:', id);
    this.isLoading = true;
    this.taxService
      .removeTax(id)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('tax.deleted'),
          });
          this.getReportData();
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.delete_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        },
      });
  }

  // Khóa/mở khóa thuế
  onLock(id: string) {
    this.isLoading = true;
    let newActiveState: boolean;
    this.taxService
      .getTax(id)
      .pipe(
        switchMap((res) => {
          const tax = res.data.Tax;
          newActiveState = !tax.active;
          return this.taxService.updateTax(id, { active: newActiveState });
        }),
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate(
              newActiveState ? 'tax.activate_success' : 'tax.deactivate_success'
            ),
          });
          this.getReportData();
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.toggle_active_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        },
      });
  }

  // Xóa vĩnh viễn (chưa triển khai)
  onPermanentDelete(id: string) {
    this.modal.info({
      nzTitle: this.transloco.translate('tax.permanent_delete'),
      nzContent: 'Chức năng xóa vĩnh viễn chưa được triển khai',
    });
  }

  // Dừng chiến dịch tự động
  onStopAutoCampaign(id: string) {
    this.isLoading = true;
    this.taxService
      .updateTax(id, { active: false }) // Sửa: dùng active thay vì is_active
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('tax.stop_campaign_success'),
          });
          this.getReportData();
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.stop_campaign_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        },
      });
  }

  // Khởi động lại chiến dịch tự động
  onRestartAutoCampaign(id: string) {
    this.isLoading = true;
    this.taxService
      .updateTax(id, { active: true }) // Sửa: dùng active thay vì is_active
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate('tax.restart_campaign_success'),
          });
          this.getReportData();
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.restart_campaign_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        },
      });
  }
}