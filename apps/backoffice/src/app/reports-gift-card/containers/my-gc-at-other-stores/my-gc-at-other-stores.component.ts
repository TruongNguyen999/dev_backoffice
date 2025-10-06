import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IMyGiftCardAtOtherStoresRequest } from '@bepos/models-v1';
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
import { giftCardColumns } from '@bo/reports-gift-card/models/gift-card-columns';
import { GIFT_CARD_IDS } from '@bo/reports-gift-card/models/gift-card-ids';
import { ICellContext, IRowData } from '@bo/shared/models/table';
import { getColumns } from '@bo/shared/utils/column-table';
import { arrayToStringOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { saveAs } from 'file-saver';

@Component({
  selector: 'be-my-gc-at-other-store',
  templateUrl: './my-gc-at-other-stores.component.html',
  styleUrls: ['./my-gc-at-other-stores.component.scss']
})
export class MyGcAtOtherStoresComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  allColumns = giftCardColumns;

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  readonly reportId = GIFT_CARD_IDS.MY_GC_AT_OTHER_STORES;

  queryParams = {
    current_site_id: '',
    from: null,
    to: null
  };

  filterForm: FormGroup;
  get currentSite(): FormControl {
    return this.filterForm.get('current_site_id') as FormControl
  }
  get usedAtSites(): FormControl {
    return this.filterForm.get('used_at_sites') as FormControl
  }
  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl
  }

  destroyed$ = new Subject<void>();

  @ViewChild('renderLocationDetail', {static: true}) renderLocationDetail: TemplateRef<ICellContext>;
  page = 1;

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
    this.header.title = 'my-gift-card-at-other-stores-overall';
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
      used_at_sites: used_at_sites ? used_at_sites.split(',') : null,
      dateRange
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
    if(this.filterForm.invalid) {
      return this.filterForm.markAllAsTouched();
    }

    this.isLoading = true;
    this.queryParams = this.buildRequestBody();
    this.giftCardService
      .retrieveMyGiftCardAtOtherStores<IRowData>({ ...this.buildRequestBody(), page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta }) => {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal._no_of_rows;
      this.page = page;
    });
  }

  updateLocationAndState(body: IMyGiftCardAtOtherStoresRequest) {
    this.queryParams = body;
    const { used_at_sites } = body;

    const query = this.mergeQuery(
      body,
      ['current_site_id', 'from', 'to']
    );
    query.used_at_sites = arrayToStringOrNull(used_at_sites);

    this.updateCurrentLocation({ queryParams: query });
  }

  buildRequestBody(): IMyGiftCardAtOtherStoresRequest {
    const { value: { current_site_id, used_at_sites, dateRange }} = this.filterForm;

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
      current_site_id,
      used_at_sites: (used_at_sites && used_at_sites.length !== 0) ? used_at_sites : null
    } as IMyGiftCardAtOtherStoresRequest;
  }

  private getColumns() {
    return this.appContext.employeeId$.pipe(
      switchMap(employeeId => this.employeeService
        .getColumnSettingsForReportOneTime(employeeId, this.reportId))
    );
  }

  onExcelExport() {
    this.isExporting = true;
    const request = {
      ...this.buildRequestBody(),
      page: 1,
      size: 100_000
    };
    const meta = {
      title: this.transloco.translate('my-gift-card-at-other-stores-overall'),
      file_name: this.transloco.translate('my-gift-card-at-other-stores-overall.filename'),
      sheet_name: this.transloco.translate('my-gift-card-at-other-stores-overall.filename')
    };

    this.getColumns()
      .pipe(
        switchMap(({ columns }) => {
          const cols = getColumns(columns, this.allColumns, this.transloco);
          return this.giftCardService.downloadMyGiftCardAtOtherStores({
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
      .subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private updateColumnsSetting() {
    this.allColumns = this.allColumns.map(col => {
      if (col.key === '_site_name') {
        return {
          ...col,
          templateRef: this.renderLocationDetail
        }
      }
      return { ...col };
    })
  }
}
