import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IInventoryAdjustmentRequest, IStockOrderRequestBody } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from 'date-fns';
import { Observable, of, Subject } from 'rxjs';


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
  status: string[] = null;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'search-text',
  })
  searchText = '';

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
  selector: 'be-adjustment-orders-request',
  templateUrl: './adjustment-orders.component.html',
  styleUrls: ['./adjustment-orders.component.scss'],
})
export class AdjustmentOrdersComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IStockOrderRequestBody> implements OnInit, OnDestroy {

  readonly reportId = REPORT_IDS.INVENTORY_ADJUSTMENT;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  filterForm: FormGroup;
  defaultState: SearchCriteria = new SearchCriteria();

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;
  destroyed$ = new Subject<void>();

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    protected transloco: TranslocoService,
    protected paramsStorageService: UrlParamsService<SearchCriteria>,
    protected appContext: AppContext,
    protected employeeService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, employeeService, transloco);

  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'inventory.adjustment_orders';
    this.filterForm = this.fb.group({
      sites: [this.state.sites],
      status: [this.state.status],
      page: this.state.page,
      searchText: this.state.searchText,
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
    });
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  search(request): Observable<any> {
    return this.inventoryService.getStockOrders(request);
  }

  searchParams(): IStockOrderRequestBody {
    return {
      page: this.state.page,
      size: 10,
      // to_sites: this.state.sites,
      // from_sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      // status: this.state.status,
      search_text: this.state.searchText,
      // type: 'adjust',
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

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('inventory.adjustment_orders.filename'),
      sheets: [
        {
          title: this.transloco.translate('inventory.adjustment_orders'),
          sheetName: this.transloco.translate('inventory.adjustment_orders.filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request): Observable<any> {
    return this.inventoryService.downloadStockOrders(request);
  }
}
