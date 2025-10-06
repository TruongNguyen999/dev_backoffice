import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  INVENTORY_STATUS_LABELS,
  ISearchMenuResponse,
  STOCK_ORDER_STATUS,
} from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import {
  DATA_TYPES,
  ISearchCriteria,
  StateProperty,
  UrlParamsService,
} from '@bo/core/services/url-params.service';
import {
  BaseReportComponent,
  IExportMetadata,
} from '@bo/shared/report-state-management/base-report';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch? = true;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'page',
  })
  page = 1;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'limit',
  })
  limit = 100;
}

@Component({
  selector: 'be-stock-check',
  templateUrl: './stock-check.component.html',
  styleUrls: ['./stock-check.component.scss'],
})
export class StockCheckComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, any>
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();

  FilterStatus: string = null;
  readonly reportId = 'stock_check';
  filterForm: FormGroup;

  isVisibleStockForm: boolean = false;
  selectedStock: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private inventoryService: InventoryService,
    protected transloco: TranslocoService,
    private router: Router,
    private message: NzMessageService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'inventory.stock_check.title';
    this.activatedRoute.data.subscribe(data => {
      this.FilterStatus = data.FilterStatus;
      if (this.FilterStatus) {
        this.header.title = 'inventory.stock_check.title_approval';
      }
    });
    this.filterForm = this.fb.group({
      searchText: this.state.searchText,
      page: this.state.page,
      limit: this.state.limit,
    });
  }

  transformSearchResponse(response: IReportResponse<ISearchMenuResponse>) {
    return {
      ...response,
      rows: response.rows.map(r => ({
        ...r,
        site: r.available_at_all_sites
          ? this.transloco.translate('all_sites')
          : (r.available_at_sites || []).map(s => s.name).join(', '),
      })),
    };
  }

  buildState() {
    const formValue = this.filterForm.value;
    return {
      searchText: formValue.searchText,
      page: formValue.page,
      limit: formValue.limit,
    };
  }

  searchParams(): any {
    return {
      search: this.state.searchText,
      page: this.state.page,
      limit: this.state.limit,
    };
  }

  search(request: any): Observable<any> {
    if (this.FilterStatus) {
      request.status = STOCK_ORDER_STATUS.DRAFT;
    }
    console.log('request=',request);
    console.log('FilterStatus=',this.FilterStatus);
    return this.inventoryService.getStockCountReceipts(request).pipe(
      map(res => {
        const rows = res.data.stock_count_receipts || [];
        const meta = res.data.meta || {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
        };
        return { rows: rows, meta: meta };
      }),
    );
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  onPageChange(page: number) {
    this.filterForm.patchValue({
      page: page,
    });
    this.setState(this.buildState(), { search: true });
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  exportExcel(request: any): Observable<Blob> {
    return undefined;
  }

  exportMetadata(): IExportMetadata {
    return undefined;
  }
  getStatusClass(status: string | null | undefined): string {
    return `status status-${status || 'unknown'}`;
  }
  getStatusName(status): string {
    return INVENTORY_STATUS_LABELS[status] || status;
  }

  onViewStockByProduct(row) {
    // this.selectedBrand = brand;
    // this.isVisibleStockForm = true;
  }
  onUpdateStockCheck(row: any) {
    this.router.navigate([`/inventory/stock-check/update/${row.id}`]);
  }
  onViewStockCheck(row) {
    const extras = this.FilterStatus
      ? { queryParams: { frompage: 'approval' } }
      : {};
    this.router.navigate([`/inventory/stock-check/detail/${row.id}`], extras);
  }
  onDeleteStockCheck(row) {
    this.isLoading = true;
    this.inventoryService.removeStockCountReceipt(row.id).subscribe(res => {
      if (
        res &&
        res.error === 0 &&
        isNonEmptyData(res.data) &&
        isNonEmptyData(res.data.deletedStockCountReceipt)
      ) {
        this.message.success(this.transloco.translate('delete_success'));
        this.onSubmit();
      } else if (res && res.msg) {
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }
}
