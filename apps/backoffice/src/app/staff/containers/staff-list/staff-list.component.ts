import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ACTIVITY_TYPES, IStaffListParams } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { StaffService } from '@bo/core/services/data/staff.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';
import {
  BaseReportComponent,
  IExportCol,
  IExportParams,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd/modal'; // Thêm import này
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  roles: string[] = [];

  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
  })
  active: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText = '';

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-staff-list',
  templateUrl: './staff-list.component.html',
  styleUrls: ['./staff-list.component.scss'],
})
export class StaffListComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, IStaffListParams>
  implements OnInit, OnDestroy {
  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'staff-list';
  pageSize = 10;

  isVisibleCreateAccount = false;
  isVisibleEditAccount = false;
  selectedStaff = {};


  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  private sortDirection: string;
  private sortField: string;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private staffService: StaffService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,

    private modalService: NzModalService, // Thêm dependency này
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  get sitesControl() { return this.filterForm.get('sites'); }
  
  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'staff.list';
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      sites: [this.state.sites],
      roles: [this.state.roles],
      active: this.state.active,
      page: this.state.page,
    });
    this.onSubmit();
  }

  search(request): Observable<any> {
    request.limit = this.pageSize;
    return this.staffService.getStaffList(request).pipe(
      map(res => {
        // console.log('--------------------------------res', res);
        const rows = Array.isArray(res.data.Employees) ? res.data.Employees : [];

        const meta = res.data.meta || {
          total: rows.length,
          page: request.page || 1,
          limit: request.limit || 20,
          totalPages: request.totalPages || Math.ceil(rows.length / (request.limit || 20)),
        };

        return { rows: rows, meta: meta };
      }),
    );
  }

  onSortChange({ key, direction }) {
    this.sortDirection = direction;
    this.sortField = key;
    this.onSubmit();
  }

  searchParams(): IStaffListParams {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      search_text: this.state.searchText,
      roles: this.state.roles,
      from: null,
      to: null,
      active: this.state.active,
      sort_direction: this.sortDirection,
      sort_field: this.sortField,
    };
  }

  buildState() {
    return {
      ...this.filterForm.value,
    };
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('staff.list_filename'),
      sheets: [
        {
          title: this.transloco.translate('staff.list'),
          sheetName: this.transloco.translate('staff.list_filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  onCreateAccount(staff) {
    // Chỉ cho phép tạo account mới khi chưa có account_email
    if (!staff.account_email) {
      this.selectedStaff = staff;
      this.isVisibleCreateAccount = true;
    }
  }

  onCancelCreateAccount() {
    this.isVisibleCreateAccount = false;
  }

  onCreateAccountSuccessfully(email) {
    this.selectedStaff = {
      ...this.selectedStaff,
      login_email: email,
    };
    this.isVisibleCreateAccount = false;
    // this.isVisibleEditAccount = true;
    this.onSubmit();
  }

  onCancelEditAccount() {
    this.isVisibleEditAccount = false;
  }

  exportExcel(request: IStaffListParams & IExportParams): Observable<Blob> {
    return this.staffService.downloadStaffList(request);
  }

  getFullName(staff: any): string {
    return getEmployeeFullName(staff);
  }

  // Thêm phương thức onDelete
  onDelete(staff: any) {
    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm_delete_title'),
      nzContent: this.transloco.translate('confirm_delete_content'),
      nzOkText: this.transloco.translate('delete'),
      nzCancelText: this.transloco.translate('cancel'),
      nzOnOk: () => {
        this.staffService.deleteUser(staff.id).subscribe(
          () => {
            // Xóa thành công, làm mới bảng
            this.onSubmit();
            this.modalService.success({
              nzTitle: this.transloco.translate('delete_success'),
              nzContent: this.transloco.translate('delete_success_content'),
            });
          },
          (error) => {
            // Xử lý lỗi
            console.error('Error deleting staff:', error);
            this.modalService.error({
              nzTitle: this.transloco.translate('delete_error'),
              nzContent: this.transloco.translate('delete_error_content'),
            });
          }
        );
      },
    });
  }
}