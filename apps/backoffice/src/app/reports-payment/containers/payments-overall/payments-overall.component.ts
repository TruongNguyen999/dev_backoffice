import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IPaymentRequestBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { PaymentService } from '@bo/core/services/data/payment.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-payments-overall',
  templateUrl: './payments-overall.component.html',
  styleUrls: ['./payments-overall.component.scss']
})
export class PaymentsOverallComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: IRowData[] = [];
  refData: IRowData;
  summaryLine = [];
  rangeParams = [null, null];
  numberOfRows = 0;
  pageSize = 10;
  allColumns: ITableColumn[] = [];
  dynamicColumns: ITableColumn[] = [];
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.PAYMENT_OVERALL;

  filterForm: FormGroup;
  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  @ViewChild('locationTmp', {static: true}) locationTmp: TemplateRef<ICellContext>;
  @ViewChild('methodTmp', {static: true}) methodTmp: TemplateRef<ICellContext>;
  page = 1;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private paymentService: PaymentService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'payments-overall';
    this.filterForm = this.fb.group({
      sites: [[]],
      dateRange: [[new Date(), new Date()]]
    });
    this.allColumns = this.getAllColumns();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites } = query;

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
      dateRange
    };
    this.filterForm.patchValue(pendingValue);

    this.getReport(this.buildPaymentOverallRequest(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReport(this.buildPaymentOverallRequest());
  }

  onSubmit() {
    this.updateLocationAndState(this.buildPaymentOverallRequest());
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.paymentService.retrievePaymentOverall<IRowData>({...request, page, size: this.pageSize})
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.refData = meta.agg;
          this.summaryLine = this.getSummaryLine();
          this.rangeParams = this.getDateRange();
          this.page = page;
          this.buildDynamicColumns();
        }
      })
  }

  fetchData($event: { page?: number }) {
    this.getReport(this.buildPaymentOverallRequest(), $event.page);
  }

  getDateRange() {
    const { value } = this.filterForm;
    const { dateRange } = value;

    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      return [+startOfDay(dateRange[0]), +endOfDay(dateRange[1])];
    }

    return [null, null];
  }

  buildPaymentOverallRequest(value = this.filterForm.value): IPaymentRequestBody {
    const { sites, dateRange } = value;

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
      sites
    } as IPaymentRequestBody;
  }

  private buildDynamicColumns() {
    this.dynamicColumns = [];
    Object.keys(this.refData).forEach(key => {
      const data = this.refData[key];
      if (typeof data === 'object' && data !== null) {
        this.dynamicColumns.push({
          title: data.name,
          key,
          dataType: TABLE_DATA_TYPES.TEMPLATE,
          meta: { isDynamic: true },
          templateRef: this.methodTmp,
          align: 'right'
        });
      }
    });
  }

  getSummaryLine() {
    const result = [];
    Object.keys(this.refData).forEach(key => {
      const data = this.refData[key];
      if (typeof data === 'object' && data !== null) {
        result.push(data);
      }
    });
    return  result;
  }

  private updateLocationAndState(body: IPaymentRequestBody) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites'],
      false
    );
    ['sites'].forEach(key => query[key] = arrayToStringOrNull(body[key]));

    this.updateCurrentLocation({ queryParams: query });
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildPaymentOverallRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('payments-overall'),
      file_name: this.transloco.translate('payments-overall.filename'),
      sheet_name: this.transloco.translate('payments-overall.filename')
    };

    const cols = [
      { header: this.transloco.translate('group'), name: '_group_name', type: TABLE_DATA_TYPES.TEXT },
      { header: this.transloco.translate('location'), name: '_site_name', type: TABLE_DATA_TYPES.TEXT },
      { header: this.transloco.translate('payment'), name: '_amount', type: TABLE_DATA_TYPES.CURRENCY }
    ];

    this.paymentService.downloadPaymentOverall({
      ...request,
      meta: {
        file_name: meta.file_name,
        sheets: [
          {
            tabName: this.transloco.translate('summary.filename'),
            title: this.transloco.translate('summary'),
            cols,
            selector: 'meta.agg'
          },
          {
            tabName: meta.file_name,
            title: meta.title,
            cols,
            selector: 'rows'
          }
        ]
      }
    }).pipe(
      finalize(() => (this.isExporting = false)),
      takeUntil(this.destroyed$)
    ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'group',
        key: '_group_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'location',
        key: '_site_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.locationTmp
      },
      {
        title: 'payment',
        key: '_amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      }
    ];
  }
}
