import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ICashBookHistoryBody, TransType } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { CASH_BOOK_IDS } from '@bo/cash-book/constants/cash-book-ids';
import { CashBookService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { CashBookPrinterService } from '@bo/core/services/printers/cash-book-printer.service';
import {
  ICellContext,
  IRowData,
  ITableColumn,
  TABLE_DATA_TYPES,
} from '@bo/shared/models/table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToNumber,
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { NzMessageService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-cash-book-history',
  templateUrl: './cash-book-history.component.html',
  styleUrls: ['./cash-book-history.component.scss'],
  providers: [CashBookPrinterService],
})
export class CashBookHistoryComponent extends BaseRoutedComponent
  implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {
  VoucherTransType = TransType;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  summary: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  page = 1;
  isLoading = false;
  isExporting = false;
  isPaymentExporting = false;
  isDetailedPaymentExporting = false;
  readonly reportId = CASH_BOOK_IDS.HISTORY;

  allColumns: ITableColumn[] = [];

  filterForm: FormGroup;
  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  destroyed$ = new Subject<void>();

  @ViewChild('renderCellSaleDate', { static: true })
  renderCellSaleDate: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleTime', { static: true })
  renderCellSaleTime: TemplateRef<ICellContext>;
  @ViewChild('renderCellType', { static: true }) renderCellType: TemplateRef<
    ICellContext
  >;
  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;
  @ViewChild('renderActionsCell', { static: true })
  renderActionsCell: TemplateRef<ICellContext>;

  constructor(
    private fb: FormBuilder,
    private cashBookService: CashBookService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
    private header: HeaderService,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.filterForm = this.fb.group({
      name: null,
      sites: [[]],
      employees: null,
      types: null,
      payment_methods: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.allColumns = this.getAllColumns();
    this.header.title = 'cash-book';
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { name, sites, employees, types, payment_methods } = query;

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
      name,
      sites: stringToArrayOrNull(sites),
      employees: stringToArrayOrNull(employees),
      types: stringToArrayOrNull(types),
      payment_methods: stringToArrayOrNull(payment_methods),
    };
    this.filterForm.patchValue(pendingValue);
    this.getReportData(this.buildCashBookHistoryRequest(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
    this.header.title = '';
  }

  onSubmit() {
    this.updateLocationAndState(this.buildCashBookHistoryRequest());
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({
      ...this.buildCashBookHistoryRequest(),
      page,
    });
  }

  getReportData(body = this.buildCashBookHistoryRequest(), page = 1) {
    this.getReport(body, page);
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.cashBookService
      .retrieveHistory({ ...request, page, size: this.pageSize })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(res => {
        const cashs = res.data.CashMovements || [];
        const meta = res.data.meta || {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
        };
        console.log(cashs);
        this.rows = cashs;
        this.rowTotal = meta.total;
      });
  }

  onEditCashBook(row) {
    this.router.navigate(['/cash-book/cashbook/edit', row['id']]);
  }

  onDeleteCashBook(id) {
    this.isLoading = true;
    this.cashBookService.removeCashBook(id).subscribe(res => {
      if (res && res.data) {
        this.message.success(
          this.transloco.translate('cashbook.remove_success'),
        );
        this.onSubmit();
      } else if (res && res.error && res.msg) {
        this.message.warning(this.transloco.translate(res.msg));
      }
    });
  }
  // onExcelExport() {
  //   this.isExporting = true;
  //   const request = {
  //     ...this.buildCashBookHistoryRequest(),
  //     page: 1,
  //     size: 100_000,
  //   };
  //   const meta = {
  //     title: this.transloco.translate('cash-book'),
  //     file_name: this.transloco.translate('cash-book.filename'),
  //     sheet_name: this.transloco.translate('cash-book.filename'),
  //   };

  //   const cols = this.allColumns;
  //   this.cashBookService.downloadHistory({
  //     ...request,
  //     meta: {
  //       file_name: meta.file_name,
  //       sheets: [
  //         {
  //           tabName: meta.file_name,
  //           title: meta.file_name,
  //           cols: cols.map(col => {
  //             if (col.name === '_trans_date') {
  //               return {
  //                 ...col,
  //                 type: TABLE_DATA_TYPES.DATE
  //               };
  //             } else if (col.name === '_trans_time') {
  //               return {
  //                 ...col,
  //                 name: '_trans_date',
  //                 type: TABLE_DATA_TYPES.TIME
  //               };
  //             }
  //             return { ...col };
  //           }),
  //           selector: 'history.rows'
  //         },
  //       ],
  //     },
  //   })
  //   .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  // }

  // onPrintCashBook(row) {
  //   this.cashBookService.retrieveCashBookDetail({ id: row._id })
  //     .pipe(
  //       withLatestFrom(this.appContext.user$),
  //       switchMap(res => {
  //         this.cashBookPrintService.open(object, info);
  //         return of(null);
  //       }),
  //       takeUntil(this.destroyed$)
  //     )
  //     .subscribe(_ => {});
  // }

  onExportPayment($event) {
    $event.preventDefault();
    const request = {
      ...this.buildCashBookHistoryRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('cash_book_payment'),
      file_name: this.transloco.translate('cash_book_payment.filename'),
      sheet_name: this.transloco.translate('cash_book_payment.filename'),
    };

    this.isPaymentExporting = true;
    this.cashBookService
      .downloadCashBookItems({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols: [
                {
                  header: this.transloco.translate('category'),
                  name: '_name',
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
                  header: this.transloco.translate('amount'),
                  name: '_amount',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
              ],
              children: { key: '_items' },
            },
          ],
        },
      })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isPaymentExporting = false)),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  onExportDetailedPayment($event) {
    $event.preventDefault();
    const request = {
      ...this.buildCashBookHistoryRequest(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('cash_book_detailed_payment'),
      file_name: this.transloco.translate(
        'cash_book_detailed_payment.filename',
      ),
      sheet_name: this.transloco.translate(
        'cash_book_detailed_payment.filename',
      ),
    };

    this.isDetailedPaymentExporting = true;
    this.cashBookService
      .downloadCashBookDetailedPayment({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.sheet_name,
              title: meta.title,
              cols: [
                {
                  header: this.transloco.translate('date'),
                  name: 'trans_date',
                  type: TABLE_DATA_TYPES.DATE,
                },
                {
                  header: this.transloco.translate('location'),
                  name: 'site_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('trans_no'),
                  name: 'trans_no',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('product_code'),
                  name: 'product_code',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('product_name'),
                  name: 'product_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('category'),
                  name: 'category_names',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('quantity'),
                  name: 'quantity',
                  type: TABLE_DATA_TYPES.NUMBER,
                },
                {
                  header: this.transloco.translate('price'),
                  name: 'price',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('amount'),
                  name: 'amount',
                  type: TABLE_DATA_TYPES.CURRENCY,
                },
                {
                  header: this.transloco.translate('method'),
                  name: 'trans_method',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('notes'),
                  name: 'notes',
                  type: TABLE_DATA_TYPES.TEXT,
                },
              ],
              children: {
                key: 'items',
              },
            },
          ],
        },
      })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isDetailedPaymentExporting = false)),
      )
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  buildCashBookHistoryRequest(
    value = this.filterForm.value,
  ): ICashBookHistoryBody {
    const { name, sites, employees, types, payment_methods, dateRange } = value;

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
      sites,
      trans_no: name ? name : null,
      employees: employees ? [employees] : null,
      types: types ? types : null,
      payment_methods: (payment_methods || []).length ? payment_methods : null,
    } as ICashBookHistoryBody;
  }

  private updateLocationAndState(body: ICashBookHistoryBody) {
    const query = this.mergeQuery(body, [
      'from',
      'to',
      'sites',
      'employees',
      'types',
      'payment_methods',
      'name',
      'page',
    ]);
    ['sites', 'employees', 'types', 'payment_methods'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'code',
        key: 'takings_id',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'amount',
        key: 'amount',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'notes',
        key: 'notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'type',
        key: 'type',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellType,
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellStatus,
      },
      {
        title: 'created_at',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true,
      },
      {
        title: 'action',
        key: 'id',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderActionsCell,
      },
    ];
  }
}
