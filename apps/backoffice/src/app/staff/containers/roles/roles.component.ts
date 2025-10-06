import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ModuleService, UserService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { BaseRoutedComponent, BrOnInit, BrAfterParseLocation, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { stringToNumber } from '@bo/shared/utils/converter';
import { NzMessageService } from 'ng-zorro-antd';
import { StaffService } from '@bo/core/services/data/staff.service';
import { ToastService } from '@bo/shared/services/toast.service';
import { activeOptions } from '@bo/staff/constants/date';

@Component({
  selector: 'be-user-list',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent extends BaseRoutedComponent implements OnInit, OnDestroy, BrOnInit, BrAfterParseLocation, BrOnSameNavigation {
  rows: IRowData[] = [];
  numberOfRows = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;
  readonly reportId = 'users';
  allColumns: ITableColumn[] = [];
  filterForm: FormGroup;
  destroyed$ = new Subject<void>();
  selectedRole: any = null;
  isSubmit:boolean = false;
  searchText: string = '';
  statusSelect = null;
  activeOptions = activeOptions;

  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;
  @ViewChild('renderCellCodeAction', { static: true }) renderCellCodeAction: TemplateRef<ICellContext>;
  @ViewChild('renderCellRoles', { static: true }) renderCellRoles: TemplateRef<ICellContext>;
  @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('createRoleModal', { static: true }) createRoleModal!: TemplateRef<any>;

  constructor(
    private header: HeaderService,
    private staffService: StaffService,
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private modal: NzModalService,
    private message: NzMessageService,
    activatedRoute: ActivatedRoute,
    private moduleService: ModuleService,
    private toast: ToastService,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }
  openCreateRoleModal(): void {
    this.router.navigate(['create'], { relativeTo: this.activatedRoute });
  }

  openEditRoleModal(row: any) {
    this.router.navigate(['edit', row.id], { relativeTo: this.activatedRoute });
  }

  brOnInit() {
    this.header.title = 'users';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search: [''],
      active: [],
      page: ['1'],
      limit: ['20'],
    });
    const body = this.buildRequest();
    this.getRoles(body, this.page);
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { page = '1', limit = '20', search , active} = query;
    page = stringToNumber(page) || 1;
    limit = stringToNumber(limit) || 20;

    const pendingValue = {
      search: search || '',
      active: this.parseActive(active),
      page: page.toString(),
      limit: limit.toString(),
    };
    this.filterForm.patchValue(pendingValue);
    this.page = page;
    this.pageSize = limit;

    // set lại biến state
    this.searchText = pendingValue.search;
    this.statusSelect = pendingValue.active;
    this.isSubmit = !!(this.searchText || this.statusSelect !== '');

    const body = this.buildRequest(pendingValue);
    this.getRoles(body, page);
  }

  brOnSameNavigation(): void {
    const body = this.buildRequest();
    this.getRoles(body, this.page);
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getRoles(body?: any, page = 1) {
    body = body || this.buildRequest();
    this.isLoading = true;
    this.staffService.getRoles({ ...body, page, limit: this.pageSize })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          if (res && res.data) {
            const { roles = [], meta = {} } = res.data;
            this.rows = roles.map(user => ({
              ...user,
              rolesDisplay: this.formatFixedRoles(user.fixed_roles)
            }));
            this.pageSize = meta.limit || this.pageSize;
            this.numberOfRows = meta.total || 0;
            this.page = meta.page || page;
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.user_load_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  onSubmit() {
    const body = this.buildRequest();
    this.searchText = body.search;
    this.statusSelect = body.active;
    if (!this.searchText && (this.statusSelect === null || this.statusSelect === '')) {
      this.isSubmit = false;  // Không cần submit nữa
    } else {
      this.isSubmit = true;  // Nếu còn giá trị, set isSubmit = true
    }
    this.updateLocationAndState({ ...body, page: 1 });
  }

  gotoPage(page = 1) {
    const body = this.buildRequest();
    this.page = page; // Update current page
    this.updateLocationAndState({ ...body, page });
    this.getRoles(body, page); // Explicitly fetch data for the new page
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, ['search', 'active', 'page', 'limit']);
    this.updateCurrentLocation({ queryParams: query });
  }

  private parseActive(active: any): boolean | '' {
    if (active === true || active === 'true') return true;
    if (active === false || active === 'false') return false;
    return '';
  }

  private buildRequest(formValue?: any): any {
    const value = formValue || this.filterForm.getRawValue();
    const { search, page, limit, active } = value;
    return {
      search: search || '',
      active: this.parseActive(active),
      page: page || '1',
      limit: limit || '20',
    };
  }

  private formatFixedRoles(fixed_roles: any[]): string[] {
    if (Array.isArray(fixed_roles) && fixed_roles.length) {
      return fixed_roles.map(role => {
        if (role === 'cashier') return 'Thu ngân';
        if (role === 'manager') return 'Quản lý';
        return role;
      });
    }
    return [];
  }

  // Remove individual filters - using setState pattern like industry component
  removeSearchFilter(): void {
    this.filterForm.patchValue({ search: '' });
    this.onSubmit();
  }

  removeSingleStatus(): void {
    this.filterForm.patchValue({
      active: null
    });
    this.onSubmit(); // gọi lại filter sau khi xóa
  }

  // Reset form controls
  resetAllFilters(): void {
    this.filterForm.patchValue({
      search: '',
      active: null
    });
    this.onSubmit();
  }

  getStatusSelect() {
    if (this.statusSelect === true) return 'Hoạt động';
    if (this.statusSelect === false) return 'Không hoạt động';
    return '';
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'Mã vai trò',
        key: 'id',
        // dataType: TABLE_DATA_TYPES.TEXT,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellCodeAction,
        defaultShow: true,
      },
      {
        title: 'Vai trò',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'Mô tả vai trò',
        key: 'description',
        dataType: TABLE_DATA_TYPES.TEXT,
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
        title: 'action',
        key: 'action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellAction,
        defaultShow: true,
      },
    ];
  }

  activeRole(role: any) {
    this.isLoading = true;
    this.isLoading = true;

    const payload = {
      name: role.name,
      description: role.description,
      active: !role.active, // Toggle active state
    };

    const apiCall = this.moduleService.updateRole(role.id!, payload);

    const subscription = apiCall.subscribe(
      (response: any) => {
        if (response.error) {
          this.isLoading = false;
          let errorMessage = response.msg || `Cập nhật vai trò thất bại. Vui lòng thử lại.`;
          this.toast.error(errorMessage || 'Đã có lỗi xảy ra, vui lòng liên hệ quản trị viên để được hỗ trợ.');
          return;
        }
        this.isLoading = false;
        this.toast.success(response.msg || `Cập nhật vai trò thành công!`);
        this, this.onSubmit();
      },
      (err) => {
        this.isLoading = false;
        this.toast.error(`Cập nhật vai trò thất bại. Vui lòng thử lại.`);
      }
    );
  }
}