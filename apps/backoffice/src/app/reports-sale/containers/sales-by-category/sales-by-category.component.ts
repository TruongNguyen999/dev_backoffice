import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ISalesByCategoryRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService, SettingService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { get } from 'lodash-es';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sales-by-category',
  templateUrl: './sales-by-category.component.html',
  styleUrls: ['./sales-by-category.component.scss'],
})
export class SalesByCategoryComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {

  rows: IRowData[] | INestedNodeData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 100_000;
  page = 1;
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.SALES_BY_CATEGORY;

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();

  queryParams = {
    sites: null,
    from: null,
    to: null,
  };

  withDetails = false;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private saleService: SaleService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    private settingService: SettingService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'sales_by_category';
    this.filterForm = this.fb.group({
      sites: null,
      categories: null,
      dateRange: [[new Date(), new Date()]],
      sortField: null,
      sortDirection: null,
    });

    this.settingService.getSetting().subscribe(setting => {
      this.withDetails = get(setting, 'report_settings.sale_category.show_as_hierarchy', false);
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { sites, categories, sort_field, sort_direction } = query;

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
      categories: stringToArrayOrNull(categories),
      sortField: sort_field,
      sortDirection: sort_direction,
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

  onSort({ key, direction }) {
    this.filterForm.patchValue({
      sortField: key,
      sortDirection: direction,
    });
    this.updateLocationAndState(this.buildRequestBody());
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({ ...this.buildRequestBody(), page });
  }

  getReportData(body?: ISalesByCategoryRequestBody, page = 1, sortField = null, sortDirection = null) {
    body = body || this.buildRequestBody();
    this.getReport(body, page, sortField, sortDirection);
  }

  getReport(request: ISalesByCategoryRequestBody, page = 1, sortField = null, sortDirection = null) {
    this.isLoading = true;
    if (!this.withDetails) {
      this.saleService
        .retrieveSaleReportByCategory<IRowData>({
          ...request,
          page,
          size: this.pageSize,
        })
        .pipe(
          finalize(() => this.isLoading = false),
          takeUntil(this.destroyed$),
        )
        .subscribe(({ rows, meta }) => {
          this.rows = rows.map(row => {
            if (row.is_multi) {
              return {
                ...row,
                id: 'mixed',
                name: this.transloco.translate('mixed_categories'),
              };
            }
            return { ...row };
          });
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal.no_of_rows;
          this.page = page;
          this.queryParams = {
            sites: request.sites,
            from: request.from,
            to: request.to,
          };
        });
    } else {
      this.saleService
        .retrieveSaleReportByCategoryWithDetails<IRowData>({
          ...request,
          page,
          size: this.pageSize,
        })
        .pipe(
          finalize(() => this.isLoading = false),
          takeUntil(this.destroyed$),
        )
        .subscribe(({ rows, meta }) => {
          this.rows = rows.map(row => {
            if (row.is_multi) {
              return {
                ...row,
                id: 'mixed',
                name: this.transloco.translate('mixed_categories'),
              };
            }
            return { ...row };
          });
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal._no_of_rows;
          this.queryParams = {
            sites: request.sites,
            from: request.from,
            to: request.to,
          };
        });
    }
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('sales_by_category'),
      file_name: this.transloco.translate('sales_by_category.filename'),
      sheet_name: this.transloco.translate('sales_by_category.filename'),
    };

    if (!this.withDetails) {
      const allColumns: ITableColumn[] = [
        { title: 'category', key: 'name', dataType: TABLE_DATA_TYPES.TEXT },
        { title: 'net', key: 'net', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'discount_amount', key: 'discount', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'coupon', key: 'discount_coupon', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'reward_discount', key: 'discount_reward', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'revenue', key: 'revenue', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'percent_revenue', key: 'revenue_percent', dataType: TABLE_DATA_TYPES.PERCENT },
        { title: 'quantity', key: 'quantity', dataType: TABLE_DATA_TYPES.NUMBER },
        { title: 'surcharge', key: 'surcharge', dataType: TABLE_DATA_TYPES.CURRENCY },
        { title: 'tax', key: 'tax', dataType: TABLE_DATA_TYPES.CURRENCY },
      ];
      this.getColumns()
        .pipe(
          switchMap(({ columns }) => {
            const cols = getColumns(columns, allColumns, this.transloco);
            return this.saleService.downloadSaleReportByCategory({
              ...request,
              meta: {
                file_name: meta.file_name,
                sheets: [
                  {
                    tabName: meta.file_name,
                    title: meta.title,
                    cols,
                  },
                ],
              },
            });
          }),
          finalize(() => this.isExporting = false),
          takeUntil(this.destroyed$),
        )
        .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
    } else {
      this.saleService.downloadSaleReportByCategoryWithDetails({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols: [
                { header: this.transloco.translate('category'), name: 'name', type: TABLE_DATA_TYPES.TEXT },
                { header: this.transloco.translate('product_name'), name: 'product_name', type: TABLE_DATA_TYPES.TEXT },
                { header: this.transloco.translate('variant'), name: 'variant_values', type: TABLE_DATA_TYPES.TEXT },
                { header: this.transloco.translate('barcode'), name: 'bar_code', type: TABLE_DATA_TYPES.TEXT },
                { header: this.transloco.translate('code'), name: 'product_code', type: TABLE_DATA_TYPES.TEXT },
                { header: this.transloco.translate('quantity'), name: 'quantity', type: TABLE_DATA_TYPES.NUMBER },
                { header: this.transloco.translate('net'), name: 'net', type: TABLE_DATA_TYPES.CURRENCY },
                {
                  header: this.transloco.translate('discount_amount'),
                  name: 'discount',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('coupon'),
                  name: 'discount_coupon',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('reward_discount'),
                  name: 'discount_reward',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                { header: this.transloco.translate('revenue'), name: 'revenue', type: TABLE_DATA_TYPES.CURRENCY },
                {
                  header: this.transloco.translate('percent_revenue'),
                  name: 'revenue_percent',
                  type: TABLE_DATA_TYPES.PERCENT,
                },
                { header: this.transloco.translate('quantity'), name: 'quantity', type: TABLE_DATA_TYPES.NUMBER },
                { header: this.transloco.translate('surcharge'), name: 'surcharge', type: TABLE_DATA_TYPES.CURRENCY },
                { header: this.transloco.translate('tax'), name: 'tax', type: TABLE_DATA_TYPES.CURRENCY },
              ],
              children: { key: 'items' },
            },
          ],
        },
      }).pipe(
        finalize(() => this.isExporting = false),
        takeUntil(this.destroyed$),
      ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
    }
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => {
        return this.employeeService.getColumnSettingsForReportOneTime(employeeId, this.reportId);
      }),
    );
  }

  private buildRequestBody(formValue?: any): ISalesByCategoryRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, categories, dateRange, sortField, sortDirection } = value;

    console.log(value);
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

    const multiIndex = (categories || []).findIndex(c => c === 'mixed');
    const include_multi = categories === null || multiIndex >= 0;

    return {
      ...dateRangeSelected,
      sites,
      categories: categories ? categories : null,
      include_multi,
      sort_field: sortField,
      sort_direction: sortDirection,
    } as ISalesByCategoryRequestBody;
  }

  private updateLocationAndState(body: ISalesByCategoryRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'categories', 'page', 'sort_field', 'sort_direction'],
    );
    ['sites', 'categories'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: query });
  }
}
