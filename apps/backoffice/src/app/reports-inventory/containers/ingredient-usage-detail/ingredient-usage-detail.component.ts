import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IngredientUsageDetailRequestBody } from '@bepos/models-v1';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, IRouterState } from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data/';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-ingredient-usage-detail',
  templateUrl: './ingredient-usage-detail.component.html',
  styleUrls: ['./ingredient-usage-detail.component.scss']
})
export class IngredientUsageDetailComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, OnDestroy {

  readonly reportId = REPORT_IDS.INGREDIENT_USAGE_DETAIL;
  itemColumns: ITableColumn[] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  page = 1;
  pageSize = 100_000;

  tableTitle: string;

  isLoading = false;
  isExporting = false;

  exportQuery;
  destroyed$ = new Subject<void>();

  constructor(
    location: Location,
    private inventoryService: InventoryService,
    private transloco: TranslocoService,
    router: Router,
    activatedRoute: ActivatedRoute,
    private appCtx: AppContext,
    private header: HeaderService,
  ) {
    super(router, activatedRoute, location);
   }

  brOnInit() {
    this.header.title = 'ingredient_usage_detail';
    this.itemColumns = this.getAllColumns();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    const { paramMap } = this.routerState;
    const product_name = paramMap.get('name');
    this.tableTitle = product_name;

    if(Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from , to} = query;
    const { sites, product_id, page = 1 } = query;
    from = stringToNumber(from);
    to = stringToNumber(to);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if(dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    const pendingQuery = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      product_id,
    };

    const body = this.buildRequest(pendingQuery);
    this.getReportData (body, page);
  }

  getReportData(body?: IngredientUsageDetailRequestBody, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: IngredientUsageDetailRequestBody, page = 1) {
    this.isLoading = true;

    this.inventoryService
      .getIngredientUsageDetail<IRowData>({ ...request, page, size: 100_000})
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta }) => {
        if(rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal._no_of_rows;
        }
      this.page = page;
      })
  }

  buildRequest(queryData?: any): IngredientUsageDetailRequestBody{
    const { sites, product_id, dateRange} = queryData;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    }

    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = {};
    }
    this.exportQuery = {
      ...dateRangeSelected,
      sites: sites ? sites : null,
      product_id: product_id ? product_id : null
    } as IngredientUsageDetailRequestBody;
    return this.exportQuery;
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(this.exportQuery),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: 'ingredient_usage_detail',
      file_name: 'ingredient_usage_detail.filename',
      sheet_name: 'ingredient_usage_detail.filename'
    };
    this.inventoryService.downloadIngredientUsageDetail({
      ...request,
      meta: {
        file_name: meta.file_name,
        sheets: [
          {
            tabName: meta.file_name,
            title: meta.title,
            cols: [
              {
                header: this.transloco.translate('products_sold'),
                name: 'product_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('product_code'),
                name: 'product_code',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('unit'),
                name: 'unit',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('total_quantity'),
                name: 'quantity',
                type: TABLE_DATA_TYPES.NUMBER,
              }
            ]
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

  private getAllColumns(): ITableColumn [] {
    return [
      {
        title: 'products_sold',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'product_code',
        key: '_product_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'unit',
        key: '_unit',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'total_quantity',
        key: '_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      }
    ]
  }
}
