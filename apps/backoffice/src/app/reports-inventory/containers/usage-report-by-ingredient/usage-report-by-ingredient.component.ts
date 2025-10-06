import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IUsageByIngredientRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data/inventory.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { IQueries } from '@bo/shared/services/report-sales.service';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ingredientDetail } from '../../constants/router-links';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-usage-report-by-ingredient',
  templateUrl: './usage-report-by-ingredient.component.html',
  styleUrls: ['./usage-report-by-ingredient.component.scss']
})
export class UsageReportByIngredient extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.USAGE_REPORT_BY_INGREDIENT;
  ingredientDetail = ingredientDetail;

  constructor(
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private appContext: AppContext,
    private inventoryService: InventoryService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
   }

  @ViewChild('ingredientDetailTmp', {static: true}) ingredientDetailTmp: TemplateRef<ICellContext>;
  filterForm: FormGroup;
  get categories() {
    return this.filterForm.get('categories') as FormControl;
  }
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  ingredientQuery: IQueries;

  destroyed$ = new Subject<void>();
  page = 1;
  allColumns: ITableColumn[] = [];
  brOnInit() {
    this.header.title = 'usage_report_by_ingredient';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      products: null,
      sites: null,
      categories: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.ingredientQuery = {
      product: '',
      from: 0,
      to: 0,
      sites: ''
    }
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if(Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1} = query;
    const { sites, products, categories } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if(dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }
    const pendingValue = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      products: stringToArrayOrNull(products),
      categories
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.ingredientQuery = this.buildQueryParam();
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IUsageByIngredientRequestBody, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }
  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getReport(request: IUsageByIngredientRequestBody, page = 1){
    this.isLoading = true;
    this.inventoryService
      .getUsageByIngredient<IRowData>({ ...request, page, size: 10})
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
  };

  buildRequest (formValue?: any): IUsageByIngredientRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, products, dateRange, categories } = value;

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
    } as IUsageByIngredientRequestBody;
  }

  onSubmit () {
    const body = this.buildRequest();
    this.ingredientQuery = this.buildQueryParam();
    this.updateLocationAndState(body);
  }

  private updateLocationAndState(body: IUsageByIngredientRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'products', 'categories', 'page']
    );
    ['sites', 'products', 'categories'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query
    });
    this.ingredientQuery = this.buildQueryParam();
  }

  buildQueryParam(){
    return this.getCurrentQueries(['from', 'to', 'sites']);
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('usage_report_by_ingredient'),
      file_name: this.transloco.translate('usage_report_by_ingredient.filename'),
      sheet_name: this.transloco.translate('usage_report_by_ingredient.filename')
    };
    this.inventoryService.downloadUsageByIngredient({
      ...request,
      meta: {
        file_name: meta.file_name,
        sheets: [
          {
            tabName: meta.file_name,
            title: meta.title,
            cols: [
              {
                header: this.transloco.translate('ingredient_name'),
                name: 'product_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('ingredient_code'),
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

  gotoPage(page = 1) {
    const body = this.buildRequest();
    this.updateLocationAndState({
      ...body,
      page
    });
  }

  private getAllColumns(): ITableColumn [] {
    return [
      {
        title: 'ingredient_name',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.ingredientDetailTmp,
        defaultShow: true
      },
      {
        title: 'ingredient_code',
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
