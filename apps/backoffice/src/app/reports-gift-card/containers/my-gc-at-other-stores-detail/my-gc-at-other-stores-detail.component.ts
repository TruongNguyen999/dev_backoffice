import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IGiftCardDetailRequest } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { GiftCardService } from '@bo/core/services/data';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import { HeaderService } from '@bo/core/services/header.service';
import { GIFT_CARD_IDS } from '@bo/reports-gift-card/models/gift-card-ids';
import { INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-my-gc-at-other-stores-detail',
  templateUrl: './my-gc-at-other-stores-detail.component.html',
  styleUrls: ['./my-gc-at-other-stores-detail.component.scss'],
})
export class MyGcAtOtherStoresDetailComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  parentColumns: ITableColumn[] = [
    {
      title: 'serial_number',
      key: '_code',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true,
    },
    {
      title: 'created_at',
      key: '_created_at',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true,
    },
    {
      title: 'expired_date',
      key: '_expired_date',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true,
    },
    {
      title: 'last_used_date',
      key: '_last_used_date',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true,
    },
    {
      title: 'sold',
      key: '_sold',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
    {
      title: 'added',
      key: '_added',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
    {
      title: 'topup',
      key: '_topup',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
    {
      title: 'redeemed',
      key: '_redeemed',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
    {
      title: 'adjusted',
      key: '_adjusted',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
  ];
  childColumns: ITableColumn[] = [
    {
      title: 'location',
      key: 'site_name',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true,
    },
    {
      title: 'created_at',
      key: 'created_at',
      dataType: TABLE_DATA_TYPES.DATETIME,
      defaultShow: true,
    },
    {
      title: 'action',
      key: 'action',
      dataType: TABLE_DATA_TYPES.TEMPLATE,
      defaultShow: true,
    },
    {
      title: 'employee',
      key: 'employee_name',
      dataType: TABLE_DATA_TYPES.TEXT,
      defaultShow: true,
    },
    {
      title: 'amount',
      key: 'amount',
      dataType: TABLE_DATA_TYPES.CURRENCY,
      defaultShow: true,
    },
  ];

  rows: INestedNodeData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  readonly reportId = GIFT_CARD_IDS.MY_GC_AT_OTHER_STORES_DETAIL;

  filterForm: FormGroup;
  get currentSite(): FormControl {
    return this.filterForm.get('current_site_id') as FormControl;
  }
  get usedAtSites(): FormControl {
    return this.filterForm.get('used_at_sites') as FormControl;
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  @ViewChild('renderCellTranslate', { static: true }) renderCellTranslate: TemplateRef<any>;
  @ViewChild('renderCellCode', { static: true }) renderCellCode: TemplateRef<any>;

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private giftCardService: GiftCardService,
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
    this.header.title = 'my-gift-card-at-other-stores-detail';
    this.filterForm = this.fb.group({
      current_site_id: [null, Validators.required],
      used_at_sites: null,
      dateRange: [[new Date(), new Date()]],
    });
    this.updateColumnsSetting();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (!query || Object.keys(query).length <= 0) {
      return;
    }
    let { from, to } = query;
    const { current_site_id, used_at_sites } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    this.filterForm.patchValue({
      current_site_id,
      used_at_sites: (used_at_sites && used_at_sites.length !== 0) ? used_at_sites.split(',') : null,
      dateRange,
    });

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

  onSubmit() {
    this.updateLocationAndState(this.buildRequestBody());
  }

  fetchData($event: { page?: number }) {
    this.getReport($event.page);
  }

  getReport(page = 1) {
    if (this.filterForm.invalid) {
      return this.filterForm.markAllAsTouched();
    }

    this.isLoading = true;
    this.giftCardService
      .retrieveMyGiftCardAtOtherStoresDetail<IRowData>({ ...this.buildRequestBody(), page, size: this.pageSize, })
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe(({ rows, meta }) => {
        this.rows = (rows || []).map(data => {
          const { _actions, ...rest } = data;
          return {
            children: _actions,
            rowData: rest,
          };
        });
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;
      });
  }

  updateLocationAndState(body: IGiftCardDetailRequest) {
    const { used_at_sites } = body;

    const query = this.mergeQuery(
      body,
      ['current_site_id', 'from', 'to']
    );
    query.used_at_sites = arrayToStringOrNull(used_at_sites);
    this.updateCurrentLocation({ queryParams: query });
  }

  buildRequestBody(): IGiftCardDetailRequest {
    const { current_site_id, used_at_sites, dateRange } = this.filterForm.value;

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
      current_site_id,
      used_at_sites: used_at_sites ? used_at_sites : null,
    } as IGiftCardDetailRequest;
  }

  onExcelExport() {
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000,
    };
    const meta = {
      title: this.transloco.translate('my-gift-card-at-other-stores-detail'),
      file_name: this.transloco.translate('my-gift-card-at-other-stores-detail.filename'),
      sheet_name: this.transloco.translate('my-gift-card-at-other-stores-detail.filename'),
    };
    this.isExporting = true;
    this.giftCardService
      .downloadMyGiftCardAtOtherStoresDetail({
        ...request,
        meta: {
          file_name: meta.file_name,
          sheets: [
            {
              tabName: meta.file_name,
              title: meta.title,
              cols: [
                {
                  header: this.transloco.translate('serial_number'),
                  name: 'code',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('expired_date'),
                  name: 'expired_date',
                  type: TABLE_DATA_TYPES.DATE,
                },
                {
                  header: this.transloco.translate('location'),
                  name: 'site_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('created_at'),
                  name: 'created_at',
                  type: TABLE_DATA_TYPES.DATE,
                },
                {
                  header: this.transloco.translate('created_time'),
                  name: 'created_at',
                  type: TABLE_DATA_TYPES.TIME,
                },
                {
                  header: this.transloco.translate('action'),
                  name: 'action',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('employee'),
                  name: 'employee_name',
                  type: TABLE_DATA_TYPES.TEXT,
                },
                {
                  header: this.transloco.translate('amount'),
                  name: 'amount',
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

  private updateColumnsSetting() {
    this.parentColumns = this.parentColumns.map(col => {
      if (col.key === '_code') {
        return {
          ...col,
          templateRef: this.renderCellCode,
        };
      }
      return { ...col };
    });

    this.childColumns = this.childColumns.map(col => {
      if (col.key === 'action') {
        return {
          ...col,
          templateRef: this.renderCellTranslate,
        };
      }
      return { ...col };
    });
  }
}
