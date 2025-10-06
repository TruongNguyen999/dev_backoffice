import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ISaleByStaff } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { SaleService } from '@bo/core/services/data/sale.service';
import { HeaderService } from '@bo/core/services/header.service';
import { PackageDetailUrl, SaleDetailUrl, SalesPerStaffDetailUrl } from '@bo/reports-sale/constants/router-links';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-sales-by-staff',
  templateUrl: './sales-by-staff.component.html',
  styleUrls: ['./sales-by-staff.component.scss'],
})
export class SalesByStaffComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.SALES_BY_STAFF;
  SaleDetailUrl = SaleDetailUrl;
  PackageDetailUrl = PackageDetailUrl;
  SalesPerStaffDetailUrl = SalesPerStaffDetailUrl;


  destroyed$ = new Subject<void>();
  page = 1;
  allColumns: ITableColumn[] = [];

  constructor(
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private saleService: SaleService,
    private header: HeaderService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  @ViewChild('saleNoTmp', { static: true }) saleNoTmp: TemplateRef<ICellContext>;
  @ViewChild('typeTmp', { static: true }) typeTmp: TemplateRef<ICellContext>;
  @ViewChild('packageTmp', { static: true }) packageTmp: TemplateRef<ICellContext>;
  @ViewChild('quantityTmp', { static: true }) quantityTmp: TemplateRef<ICellContext>;
  filterForm: FormGroup;

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get employees(): FormControl {
    return this.filterForm.get('employees') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  getDetailQueryParams(row) {
    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    const dateRange = this.dateRange.value;
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = {};
    }

    return {
      'auto-search': true,
      'assigned-staff': row['employee_id'],
      ...dateRangeSelected,
      sites: (this.sites.value || []).join(','),
    };
  }

  brOnInit() {
    this.header.title = 'sales_by_staff';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      sites: null,
      employees: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to, page = 1 } = query;
    const { sites, employees } = query;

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
      sites: stringToArrayOrNull(sites),
      employees: stringToArrayOrNull(employees),
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: ISaleByStaff, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getReport(request: ISaleByStaff, page = 1) {
    this.isLoading = true;
    this.saleService
      .retrieveSaleReportByStaff<IRowData>({ ...request, page, size: 10 })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = +this.rowTotal.no_of_rows;
        }
        this.page = page;
      });
  }

  buildRequest(formValue?: any): ISaleByStaff {
    const value = formValue || this.filterForm.value;
    const { sites, employees, dateRange } = value;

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
      employees: employees ? employees : null,
    } as ISaleByStaff;
  }

  onSubmit() {
    const body = this.buildRequest();
    this.updateLocationAndState(body);
  }

  private updateLocationAndState(body: ISaleByStaff) {
    const query = this.mergeQuery(body, [
      'from',
      'to',
      'sites',
      'employees',
      'page',
    ]);
    ['sites', 'employees'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('sale_by_staff'),
      file_name: this.transloco.translate('sale_by_staff.filename'),
      sheet_name: this.transloco.translate('sale_by_staff.filename'),
    };
    this.saleService
      .downloadSaleReportByStaff({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols: [
                {
                  header: this.transloco.translate('staff_name'),
                  name: 'employee_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('phone_number'),
                  name: 'employee_phone',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: 'sold_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('product'),
                  name: 'sold_product_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_products_revenue'),
                  name: 'sold_product_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('service'),
                  name: 'sold_service_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_services_revenue'),
                  name: 'sold_service_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('package'),
                  name: 'sold_package_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_package_revenue'),
                  name: 'sold_package_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('option_group'),
                  name: 'sold_option_group_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_option_groups_revenue'),
                  name: 'sold_option_group_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('voucher'),
                  name: 'sold_voucher_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_vouchers_revenue'),
                  name: 'sold_voucher_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('gift_card'),
                  name: 'sold_giftcard_quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('sold_giftcard_revenue'),
                  name: 'sold_giftcard_revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('total_revenue'),
                  name: 'revenue',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('tips'),
                  name: 'tips',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
              ],
            },
          ],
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
      page,
    });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'staff_name',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'phone_number',
        key: 'employee_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'total_quantity',
        key: 'sold_quantity',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.quantityTmp,
      },
      {
        title: 'product',
        key: 'sold_product_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_products_revenue',
        key: 'sold_product_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'service',
        key: 'sold_service_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_services_revenue',
        key: 'sold_service_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'package',
        key: 'sold_package_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_package_revenue',
        key: 'sold_package_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'option_group',
        key: 'sold_option_group_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_option_groups_revenue',
        key: 'sold_option_group_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'voucher',
        key: 'sold_voucher_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_vouchers_revenue',
        key: 'sold_voucher_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'gift_card',
        key: 'sold_giftcard_quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'sold_giftcard_revenue',
        key: 'sold_giftcard_revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'total_revenue',
        key: 'revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'tips',
        key: 'tips',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
    ];
  }
}
