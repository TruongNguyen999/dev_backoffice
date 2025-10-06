import { Component, Input, OnChanges, OnInit, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { StaffService } from '@bo/core/services/data/staff.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-base-roles-permissions',
  templateUrl: './base-roles-permissions.component.html',
  styleUrls: ['./base-roles-permissions.component.scss']
})
export class BaseRolesPermissionsComponent implements OnInit, OnChanges {

  @Input() isLoading = false;
  @Input() roleId;
  
  allColumns: ITableColumn[] = [];
  destroyed$ = new Subject<void>();
  role_permissions: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows: number;
  page = 1;
  pageSize = 10;

  
  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.allColumns = this.getAllColumns();
    console.log('this.roleId=',this.roleId);
    if(this.roleId){
      this.fetchData({page:1});
    }
  }

  ngOnChanges(changes: SimpleChanges) {
  }


  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'staff.roles.module_name',
        key: 'modulename',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'staff.name',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'description',
        key: 'description',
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
  
  fetchData($event: { page?: number }) {
    this.isLoading = true;

    this.getRolePermissions($event.page);
  }

  getRolePermissions(page) {
      this.isLoading = true;
      this.staffService.getRolePermissions(this.roleId, { page: page, size: this.pageSize })
        .pipe(
          takeUntil(this.destroyed$),
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data']) {
            const { Permissions: rows = [], meta = {} } = res['data'] || {};
            if (rows && Array.isArray(rows)) {
              this.role_permissions = rows;

              this.rowTotal = meta.total;
              this.numberOfRows = +meta.limit || rows.length;
              this.page = page;
            }
          }
        });
  }


  removePermission(rp) {
    this.isLoading = true;
    this.staffService.removeRolePermission({role_id: this.roleId, module_id: rp.moduleid, permission_id: rp.id})
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (value) => {
          this.getRolePermissions(1);
        },
        error: ({ error }) => {
          this.message.error(error.message || error);
        }
      });
  }
}
