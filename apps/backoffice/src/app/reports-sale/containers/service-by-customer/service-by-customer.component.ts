import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IServiceByCustomer } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import {
  BaseReportComponent,
  IExportCol,
  IExportMetadata,
  IExportParams,
} from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from 'date-fns';
import { Observable } from 'rxjs';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';

class SearchCriteria implements ISearchCriteria {
  @StateProperty({
    type: DATA_TYPES.BOOLEAN,
    paramName: 'auto-search',
  })
  autoSearch?: boolean;

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  sites: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  categories: string[] = [];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  services: string[];

  @StateProperty({
    type: DATA_TYPES.STRING_ARRAY,
  })
  customers: string[];

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  from?: number = +startOfMonth(Date.now());

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfMonth(Date.now());
}

@Component({
  selector: 'be-service-by-customer',
  templateUrl: './service-by-customer.component.html',
  styleUrls: ['./service-by-customer.component.scss'],
})
export class ServiceByCustomerComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IServiceByCustomer> implements OnInit, OnDestroy {
  readonly reportId = REPORT_IDS.SERVICE_BY_CUSTOMER;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  SaleDetailUrl = SaleDetailUrl;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();
  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private saleService: SaleService,
    private header: HeaderService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'service_by_customer';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      categories: [this.state.categories],
      services: [this.state.services],
      customers: [this.state.customers],
      page: this.state.page,
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
    });
  }

  exportExcel(request: IServiceByCustomer & IExportParams) {
    return this.saleService.downloadServiceByCustomerReport(request);
  }

  exportMetadata(): IExportMetadata {
    return {
      fileName: this.transloco.translate('service_by_customer.filename'),
      sheets: [
        {
          title: this.transloco.translate('service_by_customer'),
          sheetName: this.transloco.translate('service_by_customer.filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
          children: { key: 'items' },
        },
      ],
    };
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  search(request: IServiceByCustomer): Observable<IReportResponse> {
    return this.saleService.retrieveServiceByCustomerReport(request);
  }

  searchParams(): IServiceByCustomer {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      categories: this.state.categories,
      services: this.state.services,
      customers: this.state.customers,
    };
  }

  buildState() {
    const { dateRange, ...rest } = this.filterForm.value;

    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };

    return {
      ...rest,
      ...dateRangeSelected,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.setState(this.buildState(), { search: true });
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

}
