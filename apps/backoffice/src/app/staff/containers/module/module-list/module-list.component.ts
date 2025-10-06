import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ModuleService, UserService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { BaseRoutedComponent, BrOnInit, BrAfterParseLocation, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { stringToNumber } from '@bo/shared/utils/converter';
import { NzMessageService } from 'ng-zorro-antd';
import { StaffService } from '@bo/core/services/data/staff.service';
import { CreateModuleComponent } from '../create-module/create-module.component';

@Component({
  selector: 'be-user-list',
  templateUrl: './module-list.component.html',
  styleUrls: ['./module-list.component.scss']
})
export class ModuleListComponent extends BaseRoutedComponent implements OnInit, OnDestroy, BrOnInit, BrAfterParseLocation, BrOnSameNavigation {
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
  @ViewChild('renderCellmodules', { static: true }) renderCellmodules: TemplateRef<ICellContext>;
  @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderCellCode', { static: true }) renderCellCode: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    // private staffService: StaffService,
    private moduleService: ModuleService,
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
    this.header.title = 'Danh sách module';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search: [''],
      active: [true],
      page: ['1'],
      limit: ['20'],
    });
    const body = this.buildRequest();
    this.getmodules(body, this.page);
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
    this.getmodules(body, page);
  }

  brOnSameNavigation(): void {
    const body = this.buildRequest();
    console.log('brOnSameNavigation: fetching page', this.page, 'with body', body); // Debug
    this.getmodules(body, this.page);
  }

  openCreateModal(): void {
    const modalRef: NzModalRef = this.modal.create({
      nzTitle: 'Thêm mới Module',
      nzContent: CreateModuleComponent,
      nzWidth: '800px',
      nzFooter: null,
      nzMaskClosable: false,
      nzClosable: true,
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        // Reload danh sách sau khi thêm thành công
        const body = this.buildRequest();
        this.getmodules(body, this.page);
      }
    });
  }

  openEditModal(moduleData: any): void {
    const modalRef: NzModalRef = this.modal.create({
      nzTitle: 'Cập nhật Module',
      nzContent: CreateModuleComponent,
      nzWidth: '800px',
      nzFooter: null,
      nzMaskClosable: false,
      nzClosable: true,
      nzComponentParams: {
        isEdit: true,
        moduleData: moduleData
      }
    });

    modalRef.afterClose.subscribe(result => {
      if (result === 'success') {
        // Reload danh sách sau khi cập nhật thành công
        const body = this.buildRequest();
        this.getmodules(body, this.page);
      }
    });
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getmodules(body?: any, page = 1) {
    body = body || this.buildRequest();
    this.isLoading = true;
    this.moduleService.getModules({ ...body, page, limit: this.pageSize })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (res) => {
          if (res) {
            const { Modules = [], meta = {} } = res;
            this.rows = Modules.map(user => ({
              ...user,
            }));
            this.pageSize = meta.limit || this.pageSize;
            this.numberOfRows = meta.total || 0;
            this.page = meta.page || page;
          }
        },
        error: (error) => {
          this.modal.error({
            nzTitle: 'Lỗi không xác định',//this.transloco.translate('errors.user_load_failed'),
            nzContent: error.msg || error.message || 'Lỗi không xác định',
          });
        }
      });
  }

  onSubmit() {
    const body = this.buildRequest();
    // const pendingValue = {
    //   search: search || '',
    //   page: page.toString(),
    //   limit: limit.toString(),
    // };
    // this.filterForm.patchValue(pendingValue);
    // this.page = page;
    // this.pageSize = limit;
    // const body = this.buildRequest(pendingValue);
    this.getmodules(body);
    this.updateLocationAndState({ ...body, page: 1 });
  }

  gotoPage(page = 1) {
    const body = this.buildRequest();
    console.log('gotoPage: navigating to page', page, 'with body', body); // Debug
    this.page = page; // Update current page
    this.updateLocationAndState({ ...body, page });
    this.getmodules(body, page); // Explicitly fetch data for the new page
  }

  private updateLocationAndState(body: any) {
    const query = this.mergeQuery(body, ['search', 'page', 'limit']);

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

  navigateToModuleDetail(moduleCode: string, moduleName: string) {
    this.router.navigate(
      ['/hrm/module/detail', moduleCode],
      { queryParams: { moduleName: moduleName } }
    );
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'Mã module',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellCode,
        defaultShow: true,
      },
      {
        title: 'Tên module',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'Platform',
        key: 'platform',
        dataType: TABLE_DATA_TYPES.TEXT,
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
}