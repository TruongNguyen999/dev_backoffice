import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IPackageRedeemHistoryRequestBody } from '@bepos/models-v1';
import { BaseRoutedComponent, BrAfterParseLocation, BrOnInit, BrOnSameNavigation, IRouterState } from '@bo/bo-router/base-routed.component';
import { PackageService } from '@bo/core/services/data/package.service';
import { HeaderService } from '@bo/core/services/header.service';
import { PackageDetailUrl, SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-package-redeem-history',
  templateUrl: './package-redeem-history.component.html',
  styleUrls: ['./package-redeem-history.component.scss']
})
export class PackageRedeemHistoryComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.PACKAGE_USAGE_BY_USED;
  SaleDetailUrl = SaleDetailUrl;
  PackageDetailUrl = PackageDetailUrl;

  constructor(
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private packageService: PackageService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
   }

   @ViewChild('saleNoTmp', {static: true}) saleNoTmp: TemplateRef<ICellContext>;
   @ViewChild('typeTmp', {static: true}) typeTmp: TemplateRef<ICellContext>;
   @ViewChild('packageTmp', {static: true}) packageTmp: TemplateRef<ICellContext>;
  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get packages(): FormControl {
    return this.filterForm.get('packages') as FormControl;
  }
  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }
  get customers(): FormControl {
    return this.filterForm.get('customers') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();
  page = 1;
  allColumns: ITableColumn[] = [];
  brOnInit() {
    this.header.title = 'package_usage_history_by_used_date';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: '',
      packages: null,
      products: null,
      customers: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if(Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1} = query;
    const { sites, products, packages, customers } = query;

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
      packages: stringToArrayOrNull(packages),
      products: stringToArrayOrNull(products),
      customers: stringToArrayOrNull(customers)
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IPackageRedeemHistoryRequestBody, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }
  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getReport(request: IPackageRedeemHistoryRequestBody, page = 1){
    this.isLoading = true;
    this.packageService
      .getPackageRedeemHistory<IRowData>({ ...request, page, size: 10})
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

  buildRequest (formValue?: any): IPackageRedeemHistoryRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, products, packages, customers, dateRange } = value;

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
    return {
      ...dateRangeSelected,
      sites: sites ? sites : null,
      products: products ? products : null,
      packages: packages ? [packages] : null,
      customers: customers ? customers : null,
    } as IPackageRedeemHistoryRequestBody;
  }

  onSubmit () {
    const body = this.buildRequest();
    this.updateLocationAndState(body);
  }

  private updateLocationAndState(body: IPackageRedeemHistoryRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'status', 'packages', 'products', 'customers', 'page']
    );
    ['sites', 'customers', 'products', 'packages'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query
    });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('package_usage_history_by_used_date'),
      file_name: this.transloco.translate('package_usage_history_by_used_date.filename'),
      sheet_name: this.transloco.translate('package_usage_history_by_used_date.filename')
    };
    this.packageService.downloadPackageRedeemHistory({
      ...request,
      meta: {
        file_name: meta.file_name,
        sheets: [
          {
            tabName: meta.file_name,
            title: meta.title,
            cols: [
              {
                header: this.transloco.translate('redeemed_at'),
                name: '_created_at',
                type: TABLE_DATA_TYPES.DATETIME,
              },
              {
                header: this.transloco.translate('site'),
                name: '_site_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('product_name'),
                name: '_product_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('quantity'),
                name: '_quantity',
                type: TABLE_DATA_TYPES.NUMBER,
              },
              {
                header: this.transloco.translate('type'),
                name: '_type',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('sale_no'),
                name: '_sale_no',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('staff'),
                name: '_employee_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('customer_name'),
                name: '_customer_name',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('customer_phone'),
                name: '_customer_phone',
                type: TABLE_DATA_TYPES.TEXT,
              },
              {
                header: this.transloco.translate('package'),
                name: '_package_name',
                type: TABLE_DATA_TYPES.TEXT,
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
        title: 'redeemed_at',
        key: '_created_at',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true
      },
      {
        title: 'site',
        key: '_site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'product_name',
        key: '_product_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'quantity',
        key: '_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'type',
        key: '_type',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.typeTmp,
        defaultShow: true
      },
      {
        title: 'sale_no',
        key: '_sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.saleNoTmp,
        defaultShow: true
      },
      {
        title: 'staff',
        key: '_employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer_name',
        key: '_customer_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer_phone',
        key: '_customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'package',
        key: '_package_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.packageTmp,
        defaultShow: true
      }
    ]
  }
}
