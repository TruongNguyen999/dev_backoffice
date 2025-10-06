import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IPackageUsageBody, PackageItemUnlimitedQtyStr } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { PackageService } from '@bo/core/services/data/package.service';
import { HeaderService } from '@bo/core/services/header.service';
import { SaleDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-package-usage',
  templateUrl: './package-usage.component.html',
  styleUrls: ['./package-usage.component.scss']
})
export class PackageUsageComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  PackageItemUnlimitedQtyStr = PackageItemUnlimitedQtyStr;
  allColumns: ITableColumn [] = [];
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  @ViewChild('redeemedTmp', {static: true}) redeemedTmp: TemplateRef<ICellContext>;

  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.PACKAGE_USAGE_BY_SALE;
  SaleDetailUrl = SaleDetailUrl;

  @ViewChild('saleNoTmp', {static: true}) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('statusTmp', {static: true}) statusTmp: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get products(): FormControl {
    return this.filterForm.get('products') as FormControl;
  }
  get status(): FormControl {
    return this.filterForm.get('status') as FormControl;
  }
  get customers(): FormControl {
    return this.filterForm.get('customers') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();
  page = 1;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private packageService: PackageService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'package_usage_history_by_sale_date';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: '',
      products: null,
      status: null,
      customers: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, status, products, customers } = query;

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
      dateRange,
      status,
      products,
      customers: stringToArrayOrNull(customers),
      sites: stringToArrayOrNull(sites)
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildPackageUsageRequest(pendingValue);
    this.getReportData(body, page);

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
    const body = this.buildPackageUsageRequest();
    this.updateLocationAndState(body);
  }

  getReportData(body?: IPackageUsageBody, page = 1) {
    body = body || this.buildPackageUsageRequest();
    this.getReport(body, page);
  }


  gotoPage(page = 1) {
    const body = this.buildPackageUsageRequest();
    this.updateLocationAndState({
      ...body,
      page
    });
  }

  getReport(request: IPackageUsageBody, page = 1) {
    this.isLoading = true;
    this.packageService
      .retrievePackageUsage<IRowData>({ ...request, page, size: 10 })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal._no_of_rows;
        }
      this.page = page;
    });
  }

  buildPackageUsageRequest(formValue?: any): IPackageUsageBody {
    const value = formValue || this.filterForm.value;
    const { sites, products, status, customers, dateRange } = value;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1])
      };
    } else {
      dateRangeSelected = {};
    }

    return {
      ...dateRangeSelected,
      sites,
      products: products ? [products] : null,
      status: status ? [status] : null,
      customers: customers ? customers : null,
    } as IPackageUsageBody;
  }

  private updateLocationAndState(body: IPackageUsageBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'status', 'products', 'customers', 'page']
    );
    ['sites', 'customers'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({
      queryParams: query
    });
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    )
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildPackageUsageRequest(),
      page: 1,
      size: 100000
    };
    const meta = {
      title: this.transloco.translate('package_usage_history_by_sale_date'),
      file_name: this.transloco.translate('package_usage_history_by_sale_date.filename'),
      sheet_name: this.transloco.translate('package_usage_history_by_sale_date.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.packageService.downloadPackageUsage({
            ...request,
            meta: {
              file_name: meta.file_name,
              sheets: [
                {
                  tabName: meta.file_name,
                  title: meta.title,
                  cols
                }
              ]
            }
          })
        }),
        takeUntil(this.destroyed$),
        finalize(() => this.isExporting = false)
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }

  private getAllColumns(): ITableColumn [] {
    return [
      {
        title: 'date_time',
        key: '_created_at',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true
      },
      {
        title: 'customer_code',
        key: '_customer_code',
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
        title: 'phone_number',
        key: '_mobile_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'order_no',
        key: '_sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.saleNoTmp,
        defaultShow: true
      },
      {
        title: 'package',
        key: '_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'package_code',
        key: '_product_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'expired_date',
        key: '_expired_date',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true
      },
      {
        title: 'status',
        key: '_status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.statusTmp,
        defaultShow: true
      },
      {
        title: 'used',
        key: '_redeemed',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.redeemedTmp,
        defaultShow: true
      }
    ]
  }
}
