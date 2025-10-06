import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IGiftCardHistoryBody } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { GiftCardService } from '@bo/core/services/data/gift-card.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-gift-card-history',
  templateUrl: './gift-card-history.component.html',
  styleUrls: ['./gift-card-history.component.scss']
})
export class GiftCardHistoryComponent extends BaseRoutedComponent implements BrOnInit, OnDestroy, BrOnSameNavigation, BrAfterParseLocation {
  summaryColumns = [
    { header: 'added', name: 'added' },
    { header: 'sold', name: 'sold' },
    { header: 'topup', name: 'topup' },
    { header: 'adjusted', name: 'adjusted' },
    { header: 'redeemed', name: 'redeemed' },
    { header: 'outstanding_balance', name: 'balance' },
  ];

  allColumns: ITableColumn[] = [];

  rows: IRowData[] = [];
  rowTotal: IRowData = {};
  isLoading = false;
  isExporting = false;
  readonly reportId = REPORT_IDS.GIFT_CARD;
  numberOfRows = 0;
  pageSize = 10;

  @ViewChild('codeTmp', {static: true}) codeTmp: TemplateRef<ICellContext>;
  @ViewChild('idCus', {static: true}) idCus: TemplateRef<ICellContext>;

  filterForm: FormGroup;
  get code(): FormControl {
    return  this.filterForm.get('code') as FormControl;
  }
  get issuers(): FormControl {
    return this.filterForm.get('issuers') as FormControl;
  }
  get siteGroup(): FormControl {
    return this.filterForm.get('siteGroup') as FormControl;
  }
  get employees(): FormControl {
    return this.filterForm.get('employees') as FormControl;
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
    private giftCardService: GiftCardService,
    private transloco: TranslocoService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'gift_card_history';
    this.filterForm = this.fb.group({
      code: null,
      issuers: null,
      siteGroup: null,
      employees: null,
      customers: null,
      dateRange: null,
    });
    this.allColumns = this.getAllColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (!query || Object.keys(query).length <= 0) {
      return;
    }
    let { from, to } = query;
    const { sites, code, employees, customers, issuers} = query;

    from = stringToNumber(from);
    to = stringToNumber(to);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    this.filterForm.patchValue({
      siteGroup: sites ? sites.split(',') : null,
      dateRange,
      status,
      employees,
      customers,
      issuers: issuers ? issuers.split(',') : null,
      code
    });

    // this form is valid, submit form
    this.getReport();
  }

  brOnSameNavigation(): void {
    this.getReport();
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'serial_number',
        key: 'code',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.codeTmp
      },
      {
        title: 'issuer',
        key: 'issuer_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'location',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer',
        key: 'customer_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.idCus
      },
      {
        title: 'phone_number',
        key: 'customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'expired_date',
        key: 'expired_date',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true
      },
      {
        title: 'added',
        key: 'added',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'sold',
        key: 'sold',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'topup',
        key: 'topup',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'adjusted',
        key: 'adjusted',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'redeemed',
        key: 'redeemed',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'balance',
        key: 'balance',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      }
    ]
  }

  onSubmit() {
    this.updateLocationAndState(this.buildGiftCardHistoryRequest());
  }

  fetchData($event: { page?: number }) {
    this.getReport($event.page);
  }

  private updateLocationAndState(body: IGiftCardHistoryBody) {
    const { sites, issuers } = body;
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'employees', 'customers', 'code']
    );
    query.sites = arrayToStringOrNull(sites);
    query.issuers = arrayToStringOrNull(issuers);

    this.updateCurrentLocation({ queryParams: query });
  }

  buildGiftCardHistoryRequest(): IGiftCardHistoryBody {
    const { value } = this.filterForm;
    const { code, siteGroup, issuers, employees, customers, dateRange } = value;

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
      dateRangeSelected = {
      };
    }

    return {
      ...dateRangeSelected,
      sites: siteGroup,
      issuers: issuers ? issuers : null,
      //employees: employees ? [employees] : null,
      customers : customers ? customers : null,
      code
    } as IGiftCardHistoryBody
  }

  getReport(page = 1) {
    this.isLoading = true;
    this.giftCardService
      .retrieveHistory<IRowData>({...this.buildGiftCardHistoryRequest(), page, size: this.pageSize})
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta }) => {
        if (rows && Array.isArray(rows)) {
          this.rows = rows;
          this.rowTotal = meta.agg;
          this.numberOfRows = this.rowTotal.no_of_rows;
        }
      this.page = page;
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
      ...this.buildGiftCardHistoryRequest(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('gift_card_history'),
      file_name: this.transloco.translate('gift_card_history.filename'),
      sheet_name: this.transloco.translate('gift_card_history.filename')
    };

    this.getColumns().pipe(
      switchMap(({ columns }) => {
        const cols = getColumns(columns, this.allColumns, this.transloco);
        return this.giftCardService.downloadHistory({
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
      finalize(() => this.isExporting = false),
      takeUntil(this.destroyed$)
    ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`))
  }
}
