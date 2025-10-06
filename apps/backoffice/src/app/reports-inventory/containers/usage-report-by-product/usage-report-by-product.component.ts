import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IUsageByProductRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData, ITableColumn, ITreeNodeData, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-usage-report-by-product',
  templateUrl: './usage-report-by-product.component.html',
  styleUrls: ['./usage-report-by-product.component.scss']
})
export class UsageReportByProductComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  @ViewChild('renderCellParentRows', {static: true}) renderCellParentRows: TemplateRef<any>;

  allColumns: ITableColumn[] = [];
  readonly reportId = REPORT_IDS.USAGE_REPORT_BY_PRODUCT;
  rows: ITreeNodeData[] = [];
  rowTotal: ITreeNodeData;
  isLoading = false;
  isExporting = false;
  numberOfRows = 0;
  pageSize = 10;


  filterForm: FormGroup;
  get categories() {
    return this.filterForm.get('categories') as FormControl;
  }
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  private destroyed$ = new Subject<void>();
  page = 1;
  constructor(
    private fb: FormBuilder,
    location: Location,
    private inventoryService: InventoryService,
    private transloco: TranslocoService,
    private header: HeaderService,
    router: Router,
    activatedRoute: ActivatedRoute
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'usage_report_by_product';
    this.allColumns = this.getColumns();
    this.filterForm = this.fb.group({
      products: null,
      sites: null,
      categories: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { products, sites, categories } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingValue = {
      sites: stringToArrayOrNull(sites),
      products: stringToArrayOrNull(products),
      categories,
      dateRange,
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildIngredientUsageRequest(pendingValue);
    this.onGetReport(body, page);
  }

  brOnSameNavigation(): void {
    this.onGetReport();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    const body = this.buildIngredientUsageRequest();
    this.updateLocationAndState(body);
  }

  gotoPage(page = 1) {
    const body = this.buildIngredientUsageRequest();
    this.updateLocationAndState({
      ...body,
      page
    });
  }

  onGetReport(body?: IUsageByProductRequestBody, page = 1) {
    body = body || this.buildIngredientUsageRequest();
    this.getReport(body, page);
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.inventoryService
      .getUsageByProduct<IRowData>({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows.map(row => {
          return {
            ...row,
            key: row._product_id,
            __is_parent__: true,
            children: (row._material || []).map(material => ({
              _product_name: material.product_name,
              _product_code: material.product_code,
              unit_name: material.unit_name,
              quantity: material.quantity,
              avg_quantity: material.avg_quantity,
            }))
          }
        });

        this.rowTotal = meta.agg;
        this.numberOfRows = this.rowTotal._no_of_rows;
        this.page = page;
      });
  }

  buildIngredientUsageRequest(formValue?: any): IUsageByProductRequestBody {
    formValue = formValue || this.filterForm.value;
    const { sites, products, dateRange, categories } = formValue;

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

    return {
      ...dateRangeSelected,
      sites: sites ? sites : null,
      products: products ? products : null,
      categories: categories ? [categories] : null,
    } as IUsageByProductRequestBody;
  }

  private updateLocationAndState(body: IUsageByProductRequestBody) {
    const { sites, products, categories } = body;

    const query = this.mergeQuery(
      body,
      ['products', 'sites', 'categories', 'from', 'to', 'page']
    );
    query.products = arrayToStringOrNull(products);
    query.sites = arrayToStringOrNull(sites);
    query.categories = arrayToStringOrNull(categories);
    this.updateCurrentLocation({ queryParams: query });
  }

  onExcelExport() {
    const request = {
      ...this.buildIngredientUsageRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('ingredient_usage_report'),
      file_name: this.transloco.translate('ingredient_usage_report.filename'),
      sheet_name: this.transloco.translate('ingredient_usage_report.filename'),
    };
    this.isExporting = true;
    this.inventoryService
      .downloadUsageByProduct({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              selector: 'rows',
              cols: [
                {
                  header: this.transloco.translate('product'),
                  name: 'product_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('code'),
                  name: 'product_code',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('unit'),
                  name: 'unit_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: 'quantity',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('avg_quantity_per_sold_product'),
                  name: 'avg_quantity',
                  type: TABLE_DATA_TYPES.NUMBER
                },
                {
                  header: this.transloco.translate('total_sold'),
                  name: 'total_sold',
                  type: TABLE_DATA_TYPES.NUMBER
                }
              ],
              'children': { 'key': 'material' }
            }
          ]
        },
      })
      .pipe(
        finalize(() => (this.isExporting = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getColumns(): ITableColumn[] {
    return [
      {
        title: 'product',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellParentRows,
        locked: true,
        defaultShow: true
      },
      {
        title: 'code',
        key: '_product_code',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellParentRows,
        locked: true,
        defaultShow: true
      },
      {
        title: 'unit',
        key: 'unit_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'total_quantity',
        key: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'avg_quantity_per_sold_product',
        key: 'avg_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'total_sold',
        key: '_total_sold',
        dataType: TABLE_DATA_TYPES.NUMBER,
        locked: true,
        defaultShow: true
      },
    ]
  }
}
