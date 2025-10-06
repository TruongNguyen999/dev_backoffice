import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  ACTIVITY_TYPES,
  IOrdertListParams,
  IProductListParams,
} from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import { IRowData } from '@bo/shared/models/table';
import {
  BaseReportComponent,
  IExportCol,
  IExportMetadata,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, NzModalService } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { OrderService } from '@bo/core/services/data/order.service';
import { SiteService } from '@bo/core/services/data';
import { SupplierService } from '@bo/core/services/data/supplier.service';
import { ToastService } from '@bo/shared/services/toast.service';
import { SupplierDetailComponent } from '../supplier-detail/supplier-detail.component';
import { SupplierCreateOrEditComponent } from '../supplier-create-or-edit/supplier-create-or-edit.component';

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
  customers: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  employees: string[];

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
  selector: 'be-supplier-list',
  templateUrl: './supplier-list.component.html',
  styleUrls: ['./supplier-list.component.scss'],
})
export class SupplierListComponent
  extends BaseReportComponent<
    SearchCriteria,
    IReportResponse,
    IOrdertListParams
  >
  implements OnInit {
  defaultImage = '/assets/img/no-product-image.png';
  ACTIVITY_TYPES = ACTIVITY_TYPES;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  reportId = 'supplier-list';
  isVisibleModal = false;
  currentRowPrint: IRowData = {};
  recipe = null;
  isFetchingRecipe = false;
  isVisible = false;
  selectedSupplierName = null;
  isLoading = false;
  isImportModalVisible = false;
  branchControl = new FormControl(null, Validators.required);
  branchList: { id: string; name: string }[] = [];
  selectedBranch: any;
  selectedFile: File | null = null;
  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  @ViewChild('fileInput', { static: true }) fileInput: ElementRef;

  private sortDirection: string;
  private sortField: string;

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    protected employeeService: EmployeeService,
    private supplierService: SupplierService,
    private siteService: SiteService,
    private router: Router,
    private modal: NzModalService,
    private toast: ToastService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'suppliers_management';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      page: [this.state.page],
      customers: [this.state.customers],
      employees: [this.state.employees],
      active: [this.state.active],
      searchText: [this.state.searchText],
    });
    // Gọi search khi khởi tạo component
    this.search(this.searchParams()).subscribe(res => {
      this.reportResult = res;
    });
  }

  onSubmit() {
    this.filterForm.patchValue({
      page: 1,
    });
    this.setState(this.buildState(), { search: true });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  search(request): Observable<any> {
    return this.supplierService.getSupplierList(request).pipe(
      map(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          // Chuẩn hóa dữ liệu trả về để phù hợp với BaseReportComponent
          const rows = res.data.result || res.data.Suppliers || [];
          const meta = res.data.meta || {
            total: rows.length,
            page: 1,
            limit: 100,
            totalPages: 1,
          };
          return { rows, meta };
        } else if (res && res.msg) {
          this.message.success(this.transloco.translate(res.msg));
        }
      })
    );
  }

  searchParams(): any {
    return {
      page: this.state.page,
      limit: 100,
      site_id: this.state.sites,
      employee_id: this.state.employees,
      search: this.state.searchText,
      supplier_id: this.state.customers,
      from_date: null,
      to_date: null,
      active: this.state.active,
      sort_direction: this.sortDirection,
      sort_field: this.sortField,
    };
  }

  onSupplierDetail(row: any): void {
    this.modal.create({
      nzTitle: 'Thông tin chi tiết nhà cung cấp',
      nzContent: SupplierDetailComponent, // Component hiển thị thông tin chi tiết
      nzComponentParams: {
        supplier: row, // Truyền dữ liệu nhà cung cấp vào popup
      },
      nzFooter: null, // Không có footer
      nzWidth: '80%', // Đặt chiều rộng modal là 80% màn hình
      nzStyle: { maxWidth: '1000px' }, // Đặt max-width là 1000px
    });
  }

  // Xử lý chuyển trạng thái hoạt động của nhà cung cấp
  onSupplierActiveChange(row: any) {
    this.toast.success('Cập nhật trạng thái nhà cung cấp thành công');
  }

  // Xử lý xóa nhà cung cấp
  removeSupplier(row: any) {
    this.toast.success('Xóa nhà cung cấp thành công');
  }

  openCreateOrEditModal(): void {
    this.modal.create({
      nzTitle: 'Thêm mới nhà cung cấp',
      nzContent: SupplierCreateOrEditComponent,
      nzFooter: null,
      nzWidth: '600px',
      nzClosable: true,
      nzComponentParams: {
        onSuccess: () => {
          this.search(this.searchParams()).subscribe(res => {
            this.reportResult = res; // Load lại dữ liệu sau khi thêm mới thành công
          });
        },
      },
    });
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onCancelSupplier(row: any) {
    this.modal.confirm({
      nzTitle: 'Bạn có chắc muốn hủy nhà cung cấp này?',
      nzOnOk: () => {
        // Xử lý hủy nhà cung cấp tại đây
      }
    });
  }

  onRestoreSupplier(row: any) {
    this.modal.confirm({
      nzTitle: 'Bạn có chắc muốn phục hồi nhà cung cấp này?',
      nzOnOk: () => {
        // Xử lý phục hồi nhà cung cấp tại đây
      }
    });
  }

  buildState() {
    return {
      ...this.filterForm.value,
    };
  }

  exportExcel(request: any): Observable<Blob> {
    return undefined;
  }

  exportMetadata(): IExportMetadata {
    return undefined;
  }

  formatNumber(value: number): string {
    return value.toLocaleString('en-US');
  }
}
