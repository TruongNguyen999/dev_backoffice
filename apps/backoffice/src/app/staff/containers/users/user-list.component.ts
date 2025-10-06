import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal';
import { BaseRoutedComponent, BrOnInit, BrAfterParseLocation, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { stringToNumber } from '@bo/shared/utils/converter';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent extends BaseRoutedComponent implements OnInit, OnDestroy, BrOnInit, BrAfterParseLocation, BrOnSameNavigation {
  rows: IRowData[] = [];
  numberOfRows = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;
  readonly reportId = 'users';
  allColumns: ITableColumn[] = [];
  filterForm: FormGroup;
  destroyed$ = new Subject<void>();

  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;
  @ViewChild('renderCellRoles', { static: true }) renderCellRoles: TemplateRef<ICellContext>;
  @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private userService: UserService,
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private modal: NzModalService,
    private message: NzMessageService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'users';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search: [''],
      page: ['1'],
      limit: ['20'],
    });
    const body = this.buildRequest();
    this.getUsers(body, this.page);
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { page = '1', limit = '20', search } = query;
    page = stringToNumber(page) || 1;
    limit = stringToNumber(limit) || 20;

    const pendingValue = {
      search: search || '',
      page: page.toString(),
      limit: limit.toString(),
    };
    this.filterForm.patchValue(pendingValue);
    this.page = page;
    this.pageSize = limit;
    const body = this.buildRequest(pendingValue);
    console.log('brAfterParseLocation: fetching page', page, 'with body', body); // Debug
    this.getUsers(body, page);
  }

  brOnSameNavigation(): void {
    const body = this.buildRequest();
    console.log('brOnSameNavigation: fetching page', this.page, 'with body', body); // Debug
    this.getUsers(body, this.page);
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getUsers(body?: any, page = 1) {
    body = body || this.buildRequest();
    this.isLoading = true;
    this.userService.getUsersV2({ ...body, page, limit: this.pageSize })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          if (res && res.data) {
            const { users = [], meta = {} } = res.data;
            this.rows = users.map(user => ({
              ...user,
              rolesDisplay: this.formatFixedRoles(user.fixed_roles)
            }));
            this.pageSize = meta.limit || this.pageSize;
            this.numberOfRows = meta.total || 0;
            this.page = meta.page || page;
          }
        },
        error: (error) => {
          console.error('getUsers error:', error); // Debug
          this.modal.error({
            nzTitle: this.transloco.translate('errors.user_load_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  onSubmit() {
    const body = this.buildRequest();
    console.log('onSubmit: fetching page 1 with body', body); // Debug
    this.updateLocationAndState({ ...body, page: 1 });
  }

  gotoPage(page = 1) {
    const body = this.buildRequest();
    console.log('gotoPage: navigating to page', page, 'with body', body); // Debug
    this.page = page; // Update current page
    this.updateLocationAndState({ ...body, page });
    this.getUsers(body, page); // Explicitly fetch data for the new page
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, ['search', 'page', 'limit']);
    console.log('updateLocationAndState: updating URL with query', query); // Debug
    this.updateCurrentLocation({ queryParams: query });
  }

  private buildRequest(formValue?: any): any {
    const value = formValue || this.filterForm.getRawValue();
    const { search, page, limit } = value;
    return {
      search: search || null,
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

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'employee',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'email',
        key: 'email',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'phone',
        key: 'phone',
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

  onDelete(id: string) {
    this.isLoading = true;
    this.userService
      .deleteUser(id)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: (res: any) => {
          if (res.error == 0) {
            this.message.success(this.transloco.translate('user.deleted'));
            this.getUsers();
          } else {
            this.message.error(res.msg || res.message || 'Lỗi không xác định');
          }
        },
        error: (error) => {
          this.message.error(error.msg || error.message || 'Lỗi không xác định',);
        },
      });
  }

  onToggleActive(id: string) {
    this.isLoading = true;
    let newActiveState: boolean;
    this.userService
      .getUserDetailsV1(id) // Fixed: Use getUser instead of getUsers
      .pipe(
        switchMap((res: { data: any }) => {
          const user = res.data.user || res.data; // Adjust based on API response structure
          newActiveState = !user.active;
          return this.userService.updateUser(id, { active: newActiveState });
        }),
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: () => {
          this.modal.success({
            nzTitle: this.transloco.translate(
              newActiveState ? 'user.activate_success' : 'user.deactivate_success'
            ),
          });
          this.getUsers();
        },
        error: (error) => {
          this.modal.error({
            nzTitle: this.transloco.translate('errors.toggle_active_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        },
      });
  }
}