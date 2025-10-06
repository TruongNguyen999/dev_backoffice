import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ModuleService, PermissionService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { BaseRoutedComponent, BrOnInit, BrAfterParseLocation, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { stringToNumber } from '@bo/shared/utils/converter';
import { NzMessageService } from 'ng-zorro-antd';
import { el } from 'date-fns/locale';

@Component({
    selector: 'be-module-detail',
    templateUrl: './module-detail.component.html',
    styleUrls: ['./module-detail.component.scss']
})
export class ModuleDetailComponent extends BaseRoutedComponent implements OnInit, OnDestroy, BrOnInit, BrAfterParseLocation, BrOnSameNavigation {
    rows: IRowData[] = [];
    existingPermissions: IRowData[] = [];
    numberOfRows = 0;
    page = 1;
    pageSize = 20;
    isLoading = false;
    readonly reportId = 'module-permissions';
    allColumns: ITableColumn[] = [];
    filterForm: FormGroup;
    destroyed$ = new Subject<void>();
    moduleCode: string;
    moduleData: any;
    selectedPermissions: Set<string> = new Set();
    isAllChecked = false;
    isIndeterminate = false;
    moduleName: string;

    // Options cho các select
    methods = [
        { label: 'GET', value: 'GET' },
        { label: 'POST', value: 'POST' },
        { label: 'PUT', value: 'PUT' },
        { label: 'PATCH', value: 'PATCH' },
        { label: 'DELETE', value: 'DELETE' }
    ];

    platformOptions = [
        { label: 'App', value: 'app' },
        { label: 'Portal', value: 'portal' }
    ];

    moduleOptions = [
        { label: 'Quản lý nhân viên', value: 'staff' },
        { label: 'Quản lý sản phẩm', value: 'product' },
        { label: 'Quản lý đơn hàng', value: 'order' },
        { label: 'Quản lý kho', value: 'inventory' },
        { label: 'Báo cáo', value: 'report' }
    ];

    statusOptions = [
        { label: 'Đang sử dụng', value: 'active' },
        { label: 'Chưa sử dụng', value: 'inactive' }
    ];

    constructor(
        private header: HeaderService,
        private permissionService: PermissionService,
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
        this.moduleCode = this.activatedRoute.snapshot.params['code'];

        this.activatedRoute.queryParams.subscribe(params => {
            this.moduleName = params['moduleName'] || '';
        });
    }

    brOnInit() {
        this.loadModuleData();
        this.allColumns = this.getAllColumns();
        this.filterForm = this.fb.group({
            search: [''],
            platform: null,
            moduleCode: null,
            status: null,
            method: null,
            active: 0,
            page: ['1'],
            limit: ['20'],
        });
        const body = this.buildRequest();
        this.getPermissions(body, this.page);
    }

    loadModuleData() {
        if (!this.moduleCode) {
            this.router.navigate(['/staff/modules']);
            return;
        }

        // this.moduleService.getModuleByCode(this.moduleCode).subscribe({
        //     next: (res) => {
        //         if (res.Module) {
        //             this.moduleData = res.Module;
        //             this.header.title = `Chi tiết Module: ${this.moduleData.name}`;
        //             // Load selected permissions
        //             if (this.moduleData.permissions) {
        //                 this.selectedPermissions = new Set(this.moduleData.permissions.map(p => p.id));
        //             }
        //         }
        //     },
        //     error: (error) => {
        //         this.message.error('Không tìm thấy thông tin module');
        //         this.router.navigate(['/staff/modules']);
        //     }
        // });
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

    onItemCheckedChange(index: number, checked: boolean) {
        const permissionId = this.rows[index].id;
        if (checked) {
            this.selectedPermissions.add(permissionId);
        } else {
            this.selectedPermissions.delete(permissionId);
        }
        // this.saveConfiguration(permissionId, checked);
    }

    onAllChecked(checked: boolean): void {
        this.isAllChecked = checked;
        this.isIndeterminate = false;
        if (checked) {
            this.rows.forEach(row => this.selectedPermissions.add(row.id));
        } else {
            this.selectedPermissions.clear();
        }
        this.rows = this.rows.map(row => ({
            ...row,
            isSelected: checked
        }));
    }

    refreshCheckState(): void {
        const allChecked = this.rows.every(row => this.selectedPermissions.has(row.id));
        const allUnchecked = this.rows.every(row => !this.selectedPermissions.has(row.id));
        this.isAllChecked = allChecked;
        this.isIndeterminate = !allChecked && !allUnchecked;
    }

    removePermission(permissionId: string) {
        // this.saveConfiguration(permissionId, false);
        this.isLoading = true;
        let body = {
            updatePermissions: true,
            permissionId: permissionId,
            status: false
        }

        this.moduleService.updateModule(this.moduleCode, body)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (res) => {
                    if (res && res["error"] == 0) {
                        this.message.success(res["msg"] || 'Cập nhật quyền thành công');
                        this.isAllChecked = false;
                        this.isIndeterminate = false;
                        this.selectedPermissions.clear();
                        this.onSubmit();
                    } else {
                        this.message.error(res["msg"] || 'Cập nhật quyền thất bại');
                    }
                },
                error: (error) => {
                    this.modal.error({
                        nzTitle: 'Lỗi',
                        nzContent: error.message || 'Đã có lỗi xảy ra khi cập nhật quyền'
                    });
                }
            });
    }

    saveConfiguration() {
        this.isLoading = true;
        let body = {
            updatePermissions: true,
            permissions: this.selectedPermissions.size > 0 ? Array.from(this.selectedPermissions) : [],
        }

        this.moduleService.updateModule(this.moduleCode, body)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (res) => {
                    if (res && res["error"] == 0) {
                        this.message.success(res["msg"] || 'Cập nhật quyền thành công');
                        this.isAllChecked = false;
                        this.isIndeterminate = false;
                        this.selectedPermissions.clear();
                        this.onSubmit();
                    } else {
                        this.message.error(res["msg"] || 'Cập nhật quyền thất bại');
                    }
                },
                error: (error) => {
                    this.modal.error({
                        nzTitle: 'Lỗi',
                        nzContent: error.message || 'Đã có lỗi xảy ra khi cập nhật quyền'
                    });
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
        this.permissionService.getPermissionsByModule({ ...body, page, limit: this.pageSize, module_id: this.moduleCode })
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
                            isSelected: this.selectedPermissions.has(permission.id)
                        }));
                        this.existingPermissions = res.existingPermissions || [];
                        this.pageSize = meta.limit || this.pageSize;
                        this.numberOfRows = meta.total || 0;
                        this.page = meta.page || page;
                        // this.refreshCheckState();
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
        const { search, platform, moduleCode, status, page, limit, method, active } = value;
        return {
            search: search || null,
            platform: platform || null,
            module_code: moduleCode || null,
            method: method || null,
            active: active || null,
            status: status || null,
            page: page || '1',
            limit: limit || '20',
        };
    }

    private getAllColumns(): ITableColumn[] {
        return [
            // {
            //     title: ' ',
            //     key: 'checkbox',
            //     dataType: TABLE_DATA_TYPES.TEMPLATE,
            //     headerTemplateRef: this.renderHeaderCheckbox,
            //     templateRef: this.renderCellCheckbox,
            //     defaultShow: true,
            //     width: '50px',
            //     fixed: 'left'
            // },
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
            }
        ];
    }
}
