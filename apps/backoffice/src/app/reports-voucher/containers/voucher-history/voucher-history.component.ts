import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IVoucherHistoryRequestBody, VOUCHER_STATUS, VOUCHER_TYPES } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { VoucherService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { IRowData, ITableColumn } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import {
  arrayToStringOrNull,
  stringToArrayOrNull,
  stringToBooleanOrNull,
  stringToNumber
} from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import {
  allDiscountActiveColumns,
  allDiscountRedeemedColumns,
  allServiceActiveColumns,
  allServiceRedeemedColumns,
  allVoucherActiveColumns,
  allVoucherRedeemedColumns
} from '../../constants/columns';
import { REPORT_IDS } from '../../constants/report-ids';
import { saveAs } from 'file-saver';


const MAP_REPORT_IDS_COLS: { [key: string]: [ string, ITableColumn[] ]} = {
  [`${VOUCHER_TYPES.DISCOUNT}.${VOUCHER_STATUS.ACTIVE}`]: [ REPORT_IDS.VOUCHER_HISTORY_DISCOUNT_ACTIVE, allDiscountActiveColumns ],
  [`${VOUCHER_TYPES.SERVICE}.${VOUCHER_STATUS.ACTIVE}`]: [ REPORT_IDS.VOUCHER_HISTORY_SERVICE_ACTIVE, allServiceActiveColumns ],
  [`${VOUCHER_TYPES.VOUCHER}.${VOUCHER_STATUS.ACTIVE}`]: [ REPORT_IDS.VOUCHER_HISTORY_VOUCHER_ACTIVE, allVoucherActiveColumns ],
  [`${VOUCHER_TYPES.DISCOUNT}.${VOUCHER_STATUS.REDEEMED}`]: [ REPORT_IDS.VOUCHER_HISTORY_DISCOUNT_REDEEMED, allDiscountRedeemedColumns ],
  [`${VOUCHER_TYPES.SERVICE}.${VOUCHER_STATUS.REDEEMED}`]: [ REPORT_IDS.VOUCHER_HISTORY_SERVICE_REDEEMED, allServiceRedeemedColumns ],
  [`${VOUCHER_TYPES.VOUCHER}.${VOUCHER_STATUS.REDEEMED}`]: [ REPORT_IDS.VOUCHER_HISTORY_VOUCHER_REDEEMED, allVoucherRedeemedColumns ],
};

@Component({
  selector: 'be-voucher-history',
  templateUrl: './voucher-history.component.html',
  styleUrls: ['./voucher-history.component.scss'],
})
export class VoucherHistoryComponent extends BaseRoutedComponent
  implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  page = 1;

  tableParams = {
    type: VOUCHER_TYPES.SERVICE,
    status: VOUCHER_STATUS.ACTIVE,
    expired: null
  };

  filterForm: FormGroup;
  destroyed$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private voucherService: VoucherService,
    private employeeService: EmployeeService,
    private transloco: TranslocoService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'voucher_history';
    this.filterForm = this.fb.group({
      sites: null,
      status: [null, Validators.required],
      expired: null,
      type: [null, Validators.required],
      sources: null,
      dateRange: [[new Date(), new Date()]],
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1 } = query;
    const { sites, status, expired, type, sources } = query;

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
      status,
      expired: stringToBooleanOrNull(expired),
      type,
      sources: stringToArrayOrNull(sources)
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

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  gotoPage(page = 1) {
    this.updateLocationAndState({...this.buildRequestBody(), page});
  }

  getReportData(body?: IVoucherHistoryRequestBody, page = 1) {
    body = body || this.buildRequestBody();
    this.getReport(body, page);
  }

  getReport(request: IVoucherHistoryRequestBody, page = 1) {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.voucherService
      .retrieveVoucherHistory<IRowData>({
        ...request,
        page,
        size: this.pageSize
      })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      )
      .subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;

        this.tableParams = {
          type: request.type,
          status: request.status,
          expired: request.expired
        };
      });
  }

  onExcelExport() {
    const [ reportId, allCols ] = this.getReportIdAndCols();
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('voucher_history'),
      file_name: this.transloco.translate('voucher_history.filename'),
      sheet_name: this.transloco.translate('voucher_history.filename')
    };
    this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, reportId))
    ).pipe(
      switchMap(({ columns }) => {
        const cols = getColumns(columns, allCols, this.transloco);
        return this.voucherService.downloadVoucherHistory({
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

  private getReportIdAndCols(): [ string | null, ITableColumn[] | null ] {
    return MAP_REPORT_IDS_COLS[`${this.tableParams.type}.${this.tableParams.status}`] || [null, null];
  }

  private buildRequestBody(formValue?: any): IVoucherHistoryRequestBody {
    const value = formValue || this.filterForm.value;
    const { sites, status, expired, type, sources, dateRange } = value;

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
      status: status ? status : null,
      expired,
      type: type ? type : null,
      sources: sources ? sources : null
    } as IVoucherHistoryRequestBody;
  }

  private updateLocationAndState(body: IVoucherHistoryRequestBody) {
    const query = this.mergeQuery(
      body,
      [ 'from', 'to', 'sites', 'status', 'expired', 'type', 'sources', 'page' ]
    );
    [ 'sites', 'sources' ].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });

    this.updateCurrentLocation({ queryParams: query });
  }
}
