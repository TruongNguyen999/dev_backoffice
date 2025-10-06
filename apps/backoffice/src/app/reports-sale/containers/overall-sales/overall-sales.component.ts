import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IOverallSaleReportBody, ORDER_STATUS_EXCLUDE_LAY_BY } from '@bepos/models-v1';
import { BeGridComponent, REPORT_COLUMN_TYPES } from '@bepos/web-ui';
import { IReportResponse } from '@bo/core/models';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DATA_TYPES, ISearchCriteria, StateProperty, UrlParamsService } from '@bo/core/services/url-params.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData } from '@bo/shared/models/table';
import { BaseReportComponent, IExportCol } from '@bo/shared/report-state-management/base-report';
import { TranslocoService } from '@ngneat/transloco';
import { addMinutes, differenceInMinutes, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Observable } from 'rxjs';
import { first, switchMap } from 'rxjs/operators';

interface ISitesTransformed {
  id: string;
  name: string;
  isLeaf: boolean;
  children?: ISitesTransformed[];
}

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
    type: DATA_TYPES.NUMBER,
  })
  from?: number = +startOfToday();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  to?: number = +endOfToday();

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'from-time',
  })
  fromTime?: number;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
    paramName: 'to-time',
  })
  toTime?: number;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'sort-field',
  })
  sortField?: string;

  @StateProperty({
    type: DATA_TYPES.STRING,
    paramName: 'sort-direction',
  })
  sortDirection?: string;

  @StateProperty({
    type: DATA_TYPES.NUMBER,
  })
  page = 1;
}

@Component({
  selector: 'be-overall-sales',
  templateUrl: './overall-sales.component.html',
  styleUrls: ['./overall-sales.component.scss'],
})
export class OverallSalesComponent extends BaseReportComponent<SearchCriteria, IReportResponse, IOverallSaleReportBody>
  implements OnInit, OnDestroy {

  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;
  readonly reportId = REPORT_IDS.OVERALL_SALES;
  ORDER_STATUS_EXCLUDE_LAY_BY = ORDER_STATUS_EXCLUDE_LAY_BY;

  defaultState: SearchCriteria = new SearchCriteria();
  filterForm: FormGroup;

  @ViewChild('beGrid', { static: true }) beGrid: BeGridComponent;

  get gridDataSet() {
    return this.reportResult ? this.reportResult.rows : [];
  }

  get totalRows() {
    return this.reportResult ? this.reportResult.meta.no_of_rows : 0;
  }

  get rowTotal() {
    return this.reportResult ? this.reportResult.meta.agg : null;
  }

  get siteGroup(): FormControl {
    return this.filterForm.get('siteGroup') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  get timeRange(): FormControl {
    return this.filterForm.get('timeRange') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private appCtx: AppContext,
    private saleService: SaleService,
    private header: HeaderService,
    transloco: TranslocoService,
    paramsStorageService: UrlParamsService<SearchCriteria>,
    appContext: AppContext,
    empService: EmployeeService,
  ) {
    super(paramsStorageService, appContext, empService, transloco);
  }

  ngOnInit() {
    super.ngOnInit();
    this.header.title = 'sales_by_location';
    this.filterForm = this.fb.group({
      siteGroup: [this.state.sites],
      dateRange:
        this.state.from && this.state.to
          ? [[startOfDay(this.state.from), endOfDay(this.state.to)]]
          : null,
      page: this.state.page,
      timeRange: this.state.fromTime && this.state.toTime
        ? [[addMinutes(startOfToday(), this.state.fromTime), addMinutes(startOfToday(), this.state.toTime)]]
        : null,
      sortField: this.state.sortField,
      sortDirection: this.state.sortDirection,
    });
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  search(request): Observable<any> {
    return this.appCtx.user$
      .pipe(
        first(),
        switchMap(userInfo => {
          return this.saleService.retrieveOverallSaleReport<IRowData>({
            ...request,
            is_include_gc: userInfo.is_include_gc,
          });
        }),
      );
  }

  searchParams(): IOverallSaleReportBody {
    return {
      page: this.state.page,
      size: 10,
      sites: this.state.sites,
      from: this.state.from,
      to: this.state.to,
      sort_direction: this.state.sortDirection,
      sort_field: this.state.sortField,
      from_time: this.state.fromTime,
      to_time: this.state.toTime,
    };
  }

  buildState() {
    const { dateRange, siteGroup, page, timeRange, sortField, sortDirection } = this.filterForm.value;
    const dateRangeSelected = {
      from: Array.isArray(dateRange) ? +startOfDay(dateRange[0]) : null,
      to: Array.isArray(dateRange) ? +endOfDay(dateRange[1]) : null,
    };
    const timeRangeSelected = {
      fromTime: Array.isArray(timeRange) ? differenceInMinutes(timeRange[0], startOfDay(timeRange[0])) : 0,
      toTime: Array.isArray(timeRange) ? differenceInMinutes(timeRange[1], startOfDay(timeRange[1])) : 1440,
    };

    return {
      sites: siteGroup,
      ...dateRangeSelected,
      ...timeRangeSelected,
      page,
      sortField,
      sortDirection,
    };
  }

  onPageChange(page) {
    this.filterForm.patchValue({
      page,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSort({ key, direction }) {
    this.filterForm.patchValue({
      sortField: key,
      sortDirection: direction,
    });
    this.setState(this.buildState(), { search: true });
  }

  onSubmit() {
    this.filterForm.patchValue({
      page: 1,
    });
    this.setState(this.buildState(), { search: true });
  }

  onPressExport() {
    this.setState(this.buildState(), { search: false, exportExcel: true });
  }

  exportMetadata() {
    return {
      fileName: this.transloco.translate('sales_by_location.filename'),
      sheets: [
        {
          title: this.transloco.translate('sales_by_location'),
          sheetName: this.transloco.translate('sales_by_location.filename'),
          cols: this.beGrid.columns.map(c => ({
            header: c.header,
            name: c.key,
            type: c.type,
          })) as IExportCol[],
        },
      ],
    };
  }

  exportExcel(request) {
    return this.saleService.downloadOverallSaleReport(request);
  }

}
