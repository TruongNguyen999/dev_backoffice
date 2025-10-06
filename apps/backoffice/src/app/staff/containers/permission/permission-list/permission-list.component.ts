import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { PermissionService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { BaseRoutedComponent, BrOnInit, BrAfterParseLocation, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { stringToNumber } from '@bo/shared/utils/converter';
import { NzMessageService } from 'ng-zorro-antd';
import { CreatePermissionComponent } from '../create-permission/create-permission.component';

@Component({
    selector: 'be-permission-list',
    templateUrl: './permission-list.component.html',
    styleUrls: ['./permission-list.component.scss']
})
export class PermissionListComponent extends BaseRoutedComponent implements OnInit, OnDestroy, BrOnInit, BrAfterParseLocation, BrOnSameNavigation {
    rows: IRowData[] = [];
    numberOfRows = 0;
    page = 1;
    pageSize = 20;
    isLoading = false;
    readonly reportId = 'permissions';
    allColumns: ITableColumn[] = [];
    filterForm: FormGroup;
    destroyed$ = new Subject<void>();

    @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;
    @ViewChild('renderCellPermissions', { static: true }) renderCellPermissions: TemplateRef<ICellContext>;
    @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<ICellContext>;

    constructor(
        private header: HeaderService,
        private permissionService: PermissionService,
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
        this.header.title = 'Danh sách quyền';
        this.allColumns = this.getAllColumns();
        this.filterForm = this.fb.group({
            search: [''],
            active: [true],
            page: ['1'],
            limit: ['20'],
        });
        const body = this.buildRequest();
        this.getPermissions(body, this.page);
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
        this.getPermissions(body, page);
    }

    brOnSameNavigation(): void {
        const body = this.buildRequest();
        this.getPermissions(body, this.page);
    }

    openCreateModal(): void {
        const modalRef: NzModalRef = this.modal.create({
            nzTitle: 'Thêm mới quyền',
            nzContent: CreatePermissionComponent,
            nzWidth: '800px',
            nzFooter: null,
            nzMaskClosable: false,
            nzClosable: true,
        });

        modalRef.afterClose.subscribe(result => {
            if (result === 'success') {
                const body = this.buildRequest();
                this.getPermissions(body, this.page);
            }
        });
    }

    openEditModal(permissionData: any): void {
        const modalRef: NzModalRef = this.modal.create({
            nzTitle: 'Cập nhật quyền',
            nzContent: CreatePermissionComponent,
            nzWidth: '800px',
            nzFooter: null,
            nzMaskClosable: false,
            nzClosable: true,
            nzComponentParams: {
                isEdit: true,
                permissionData: permissionData
            }
        });

        modalRef.afterClose.subscribe(result => {
            if (result === 'success') {
                const body = this.buildRequest();
                this.getPermissions(body, this.page);
            }
        });
    }

    ngOnDestroy() {
        this.header.title = '';
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    getPermissions(body?: any, page = 1) {
        body = body || this.buildRequest();
        this.isLoading = true;
        this.permissionService.getPermissions({ ...body, page, limit: this.pageSize })
            .pipe(
                takeUntil(this.destroyed$),
                finalize(() => (this.isLoading = false))
            )
            .subscribe({
                next: (res) => {
                    if (res) {
                        const { Permissions = [], meta = {} } = res;
                        this.rows = Permissions.map(permission => ({
                            ...permission,
                        }));
                        this.pageSize = meta.limit || this.pageSize;
                        this.numberOfRows = meta.total || 0;
                        this.page = meta.page || page;
                    }
                },
                error: (error) => {
                    this.modal.error({
                        nzTitle: 'Lỗi không xác định',
                        nzContent: error.msg || error.message || 'Lỗi không xác định',
                    });
                }
            });
    }

    onSubmit() {
        const body = this.buildRequest();
        this.getPermissions(body);
        this.updateLocationAndState({ ...body, page: 1 });
    }

    gotoPage(page = 1) {
        const body = this.buildRequest();
        this.page = page;
        this.updateLocationAndState({ ...body, page });
        this.getPermissions(body, page);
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

    private getAllColumns(): ITableColumn[] {
        return [
            {
                title: 'Tên quyền',
                key: 'name',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: 'Mô tả',
                key: 'description',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: 'Controller Name',
                key: 'controller_name',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: 'Action Name',
                key: 'action_name',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: 'Endpoint',
                key: 'endpoint',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: 'Method',
                key: 'method',
                dataType: TABLE_DATA_TYPES.TEXT,
                defaultShow: true,
            },
            {
                title: '',
                key: 'action',
                dataType: TABLE_DATA_TYPES.TEMPLATE,
                templateRef: this.renderCellAction,
                defaultShow: true,
            },
        ];
    }
}
