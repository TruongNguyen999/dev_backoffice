import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { ProductService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { OrderService } from '@bo/core/services/data/order.service';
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
import { NgForage } from 'ngforage';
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
  search: string;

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
  selector: 'be-order-summary',
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss'],
})
export class OrderSummaryComponent
  extends BaseReportComponent<SearchCriteria, IReportResponse, any>
  implements OnInit, OnDestroy {
  defaultState: SearchCriteria = new SearchCriteria();
  readonly reportId = 'order-summary';
  filterForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
    private header: HeaderService,
    private orderService: OrderService,
    protected transloco: TranslocoService,
    private message: NzMessageService,
    private ngf: NgForage,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'inventory.order.summary_order';
    this.filterForm = this.fb.group({
      search: this.state.search,
      page: this.state.page,
      limit: this.state.limit,
    });
  }

  buildState() {
    const formValue = this.filterForm.value;
    return {
      search: formValue.search,
      page: formValue.page,
      limit: formValue.limit,
    };
  }

  searchParams(): any {
    return {
      search: this.state.search,
      page: this.state.page,
      limit: this.state.limit,
    };
  }

  search(request: any): Observable<any> {
    request.ui_mode = 'backoffice';
    return this.orderService.getReportOrderList(request).pipe(
      map(res => {
        if (
          res &&
          res.error === 0 &&
          isNonEmptyData(res.data) &&
          isNonEmptyData(res.data.result)
        ) {
          const rows = res.data.result || [];
          const meta = res.data.meta || {
            total: 1,
            page: 1,
            limit: 100,
            totalPages: 1,
          };
          return { rows: rows, meta: meta };
        } else if (res && res.msg) {
          this.message.warning(this.transloco.translate(res.msg));
        }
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

  async goToProduct(row: any): Promise<void> {
    const key = `product_${row.product_variant_id}`;
    const value = {
      product_name: row.product_name,
      product_code: row.product_code,
    };

    await this.ngf.setItem(key, value);

    this.router.navigate([
      '/inventory/order-summary/product',
      row.product_variant_id,
    ]);
  }
}
