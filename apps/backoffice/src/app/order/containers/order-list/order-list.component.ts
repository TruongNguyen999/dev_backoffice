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
import { Observable, forkJoin } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { OrderService } from '@bo/core/services/data/order.service';
import { SiteService } from '@bo/core/services/data/';
import { SiteService as SiteServiceV2 } from '@bo/core/services/data/sitev2.service';
import { ToastService } from '@bo/shared/services/toast.service';
import ErrorHandlerCustom from '@bo/core/http/error-handler-custom.intercepter';
import { saveAs } from 'file-saver';
import { environment } from 'apps/backoffice/src/environments/environment';
import { findDeepProp } from '@bo/core/utils/object.utils';
import { capitalizeFirstLetter, toVietnamese } from '@bo/core/utils/number-to-words';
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
  selector: 'be-order-list',
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss'],
})
export class OrderListComponent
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
  reportId = 'order-list';
  isVisibleModal = false;
  currentRowPrint: IRowData = {};
  recipe = null;
  isFetchingRecipe = false;
  isVisible = false;
  selectedOrderName = null;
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

  orderTypes: { key: string; label: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private headerService: HeaderService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    private toast: ToastService,
    protected employeeService: EmployeeService,
    private orderService: OrderService,
    private siteService: SiteService,
    private siteServiceV2: SiteServiceV2,
    
    private router: Router,
    private modal: NzModalService
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.headerService.title = 'orders_management';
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
    return this.orderService.getOrderList(request).pipe(
      map(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const rows = res.data.result || res.data.Orders || [];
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

  items(data: any) {
    if (data && data.error === 0) {
      return data.data.Order.items.
      filter((item: any) => item.amount > 0)
      .map((item: any) => ({
        name: item.name,
        unit: item.unit,
        quantity: item.amount,
        unitPrice: item.price,
        amount: item.price * item.amount
      }));
    }
    return [];
  }

  customer(customer_id, customer, items) {
    const data = {
      name: '',
      address: ''
    }
    if (customer_id) {
      data.name = items.data.Order.customer_full_name;
      data.address = `${findDeepProp(customer, 'address')}`;
    }
    return data;
  }

  onPrinter(row): void {
    this.isLoading = true;
    let companies = {};
    const d = new Date(row.sale_date);
    const day = d.getDate();
    const month = d.getMonth() + 1;
    const year = d.getFullYear();

    forkJoin({
      site: this.siteService.getSiteDetail(row.site_id),
      company: this.siteServiceV2.findOne(row.company_id),
      items: this.orderService.getOrderById(row.id)
    }).subscribe(({ site, company, items }) => {

      if (site && site.data && site.data.Site) {
        const s = site.data.Site;
        const address = findDeepProp(s, 'address');
        const contact_phone = findDeepProp(s, 'contact_phone');
        companies = {
          name: findDeepProp(company, 'name'),
          address: address ? address : findDeepProp(company, 'address'),
          phone: contact_phone ? contact_phone : findDeepProp(company, 'contact_phone'),
          bankAccount: "",
          bankAccountName: ""
        }
      }
      const orderData = {
        templateUrl: `${environment.templateUrl}`,
        format: "pdf",
        data: {
          company: companies,
          customer: this.customer(row.customer_id, row.customer, items),
          invoiceDate: `${day}/${month}/${year}`,
          day: day,
          month: month,
          year: year,
          items: this.items(items), //row.items

          totalTax: items.data.Order.total_tax,
          totalDiscount: items.data.Order.total_discount,
          totalCharge: items.data.Order.total_surcharge,
          finalTotal: items.data.Order.total,
          total: items.data.Order.subtotal,
          totalInWords: capitalizeFirstLetter(toVietnamese(items.data.Order.total))
        },
        options: {
          filename: "hoa-don-ban-hang.pdf",
          pdfOptions: {
            pageSize: "A4",
            marginTop: "5mm",
            marginBottom: "5mm",
            marginLeft: "5mm",
            marginRight: "5mm"
          }
        }
      }
      this.orderService.printerOrder(orderData).subscribe((blob) => {
        saveAs(blob, `Hoa-Don-Ban-Hang.pdf`);
        this.isLoading = false;
      }, (error) => {
        const { message } = ErrorHandlerCustom(error);
        this.toast.error(message);
        this.isLoading = false;
      });
    }, (error) => {
      const { message } = ErrorHandlerCustom(error);
      this.toast.error(message);
      this.isLoading = false;
    });
  }

  searchParams(): any {
    return {
      page: this.state.page,
      limit: 100,
      site_id: this.state.sites,
      employee_id: this.state.employees,
      search: this.state.searchText,
      customer_id: this.state.customers,
      from_date: null,
      to_date: null,
      active: this.state.active,
      sort_direction: this.sortDirection,
      sort_field: this.sortField,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onCancelOrder(row: any) {
    this.modal.confirm({
      nzTitle: 'Bạn có chắc muốn hủy đơn hàng này?',
      nzOnOk: () => {
        var result = this.orderService.cancelOrder(row.id).subscribe(
          (response) => {
            if (response.error === 0) {
              this.toast.success(
                response.msg || "Hủy đơn hàng thành công."
              );

              this.search(this.searchParams()).subscribe(res => {
                this.reportResult = res;
              });
            } else {
              this.toast.error(
                response.msg || "Hủy đơn hàng không thành công. Vui lòng thử lại sau."
              );
            }
          },
          (error) => {
            console.error("Cancel Order Error 2:", error);
            this.toast.error(
              "Hủy đơn hàng không thành công. Vui lòng thử lại sau."
            );
          }
        );
      }
    });
  }

  onRestoreOrder(row: any) {
    this.modal.confirm({
      nzTitle: 'Bạn có chắc muốn phục hồi đơn hàng này?',
      nzOnOk: () => {
        // Xử lý phục hồi đơn hàng tại đây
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

  getStatusLabel(status: string): string {
    const statusLabels = {
      draft: 'Đơn tạm',
      completed: 'Hoàn thành',
      cancelled: 'Đã hủy',
    };
    return statusLabels[status] || 'Không xác định';
  }

  getStatusClass(status: string): string {
    const statusClasses = {
      draft: 'status-draft',
      completed: 'status-completed',
      cancelled: 'status-cancelled',
    };
    return statusClasses[status] || 'status-unknown';
  }
}
