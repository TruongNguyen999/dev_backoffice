import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ISalesByCategoryDetailRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sales-by-category-detail',
  templateUrl: './sales-by-category-detail.component.html',
  styleUrls: ['./sales-by-category-detail.component.scss']
})
export class SalesByCategoryDetailComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {

  allColumns: ITableColumn[] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  page = 1;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.SALES_BY_CATEGORY_DETAIL;

  filterForm: FormGroup;
  get categories() {
    return this.filterForm.get('categories') as FormControl;
  }
  destroyed$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private saleService: SaleService,
    private transloco: TranslocoService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'sales_by_category_detail';
    this.filterForm = this.fb.group({
      sites: null,
      categories: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.categories.disable();

    const snapshot = this.activatedRoute.snapshot;
    const id = snapshot.paramMap.get('id');
    if (!id) { return; }
    this.filterForm.patchValue({ categories: [id] });

    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    const snapshot = this.activatedRoute.snapshot;
    const id = snapshot.paramMap.get('id');
    if (!id || Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = null;
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      categories: [ id ]
    };
    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildRequestBody(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReportData(body?: ISalesByCategoryDetailRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  getReport(request: ISalesByCategoryDetailRequestBody, page = 1) {
    this.isLoading = true;
    this.saleService
      .retrieveSaleReportByCategoryDetail<IRowData>({
        ...request,
        page,
        size: this.pageSize
      })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
        this.page = page;
      })
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_00
    };
    const meta = {
      title: this.transloco.translate('sales_by_category_detail'),
      file_name: this.transloco.translate('sales_by_category_detail.filename'),
      sheet_name: this.transloco.translate('sales_by_category_detail.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.saleService.downloadSaleReportByCategoryDetail({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.file_name,
                  cols
                }
              ]
            }
          })
        }),
        finalize(() => this.isExporting = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => {
        return this.employeeService.getColumnSettingsForReportOneTime(employeeId, this.reportId)
      })
    )
  }

  private buildRequestBody(formValue?: any): ISalesByCategoryDetailRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, dateRange } = value;

    const snapshot = this.activatedRoute.snapshot;
    const id = snapshot.paramMap.get('id');

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = {};
    }

    const multiIndex = [id].findIndex(c => c === 'mixed');
    const is_multi = multiIndex >= 0;

    return {
      ...dateRangeSelected,
      sites,
      categories: [id],
      is_multi
    } as ISalesByCategoryDetailRequestBody;
  }

  private updateLocationAndState(body: ISalesByCategoryDetailRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'page']
    );
    ['sites'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'image',
        key: 'image_url',
        dataType: TABLE_DATA_TYPES.IMAGE,
        defaultShow: true
      },
      {
        title: 'item',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'variant',
        key: 'variant',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'barcode',
        key: 'barcode',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'code',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'quantity',
        key: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'net',
        key: 'net',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'discount',
        key: 'discount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'coupon',
        key: 'discount_coupon',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'reward_discount',
        key: 'discount_reward',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'revenue',
        key: 'revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'surcharge',
        key: 'surcharge',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'tax',
        key: 'tax',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
    ]
  }

}
