import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IAppointmentRequest } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { AppContext } from '@bo/core/services/app-context.service';
import { BookingService } from '@bo/core/services/data/booking.service';
import { HeaderService } from '@bo/core/services/header.service';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { INestedNodeData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-appointment',
  templateUrl: './appointment.component.html',
  styleUrls: ['./appointment.component.scss'],
})
export class AppointmentComponent extends BaseRoutedComponent implements BrOnInit, BrOnSameNavigation, BrAfterParseLocation, OnDestroy {
  rows: INestedNodeData[] = [];
  rowTotal: INestedNodeData;
  numberOfRows = 0;
  isLoading = false;
  isExporting = false;
  filterForm: FormGroup;
  parentColumns: ITableColumn[] = [];
  childrenColumns: ITableColumn[] = [];
  totalValue = 0;
  readonly reportId = REPORT_IDS.APPOINTMENT_REPORT;

  @ViewChild('renderCellStatus', { static: true }) renderCellStatus: TemplateRef<any>;
  @ViewChild('customerTmp', { static: true }) customerTmp: TemplateRef<any>;

  get name(): FormControl {
    return this.filterForm.get('name') as FormControl;
  }

  get sites(): FormControl {
    return this.filterForm.get('sites') as FormControl;
  }

  get tags(): FormControl {
    return this.filterForm.get('tags') as FormControl;
  }

  get categories(): FormControl {
    return this.filterForm.get('categories') as FormControl;
  }

  get groups(): FormControl {
    return this.filterForm.get('groups') as FormControl;
  }

  get status(): FormControl {
    return this.filterForm.get('status') as FormControl;
  }

  get dateRange(): FormControl {
    return this.filterForm.get('dateRange') as FormControl;
  }

  get createdAtRange(): FormControl {
    return this.filterForm.get('createdAtRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private appContext: AppContext,
    private transloco: TranslocoService,
    private bookingService: BookingService,
    private header: HeaderService,
    location: Location,
    router: Router,
    activatedRoute: ActivatedRoute,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'appointments_report';
    this.filterForm = this.fb.group({
      name: '',
      sites: [[]],
      categories: null,
      dateRange: [[new Date(), new Date()]],
      createdAtRange: null,
      products: null,
      tags: null,
      groups: null,
      status: null,
    });

    this.parentColumns = this.getAllParentColumns();
    this.childrenColumns = this.getAllChildrenColumns();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }

    let { from, to, page = 1, created_from, created_to } = query;
    const { categories, products, tags, sites, status, customer_groups, search_text } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }

    created_from = stringToNumber(created_from);
    created_to = stringToNumber(created_to);
    const createdFromDate = created_from ? new Date(created_from) : 0;
    const createdToDate = created_to ? new Date(created_to) : 0;
    let createdAtRange = [];
    if (createdFromDate && compareAsc(createdFromDate, createdToDate) === -1) {
      createdAtRange = [createdFromDate, createdToDate];
    }


    const pendingValue = {
      sites: stringToArrayOrNull(sites),
      categories: stringToArrayOrNull(categories),
      products: stringToArrayOrNull(products),
      tags: stringToArrayOrNull(tags),
      status: stringToArrayOrNull(status),
      customer_groups: stringToArrayOrNull(customer_groups),
      search_text,
      dateRange,
      createdAtRange,
    };
    this.filterForm.patchValue(pendingValue);

    this.getReport(this.buildRequest(pendingValue), page);
  }

  brOnSameNavigation(): void {
    this.getReport(this.buildRequest());
  }

  ngOnDestroy(): void {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    this.updateLocationAndState(this.buildRequest());
  }

  getReport(request, page = 1) {
    this.isLoading = true;
    this.bookingService.getReport<any[]>({ ...request, page, size: 10 }).pipe(
      finalize(() => (this.isLoading = false)),
    ).subscribe(({ rows, meta }) => {
      if (rows) {
        this.rows = (rows || []).map(data => {
          const { items, ...rest } = data;
          return {
            children: items,
            rowData: rest,
          };
        });
        this.rowTotal=meta.agg;
        this.numberOfRows = meta.agg.no_of_rows;
        this.totalValue = meta.agg.total;
      }
    });
  }

  fetchData($event: { page?: number }) {
    this.isLoading = true;
    this.getReport(this.buildRequest(), $event.page);
  }

  buildRequest(value = this.filterForm.value): IAppointmentRequest {
    const { name, sites, categories, products, groups, tags, status, dateRange, createdAtRange } = value;
    const [startTime, endTime] = dateRange || [null, null];
    const [createdFrom, createdTo] = createdAtRange || [null, null];
    const normalizeArray = (data) => (data || []).length ? data : null;
    return {
      categories: normalizeArray(categories),
      products: normalizeArray(products),
      tags: normalizeArray(tags),
      sites: normalizeArray(sites),
      status: normalizeArray(status),
      customer_groups: normalizeArray(groups),
      search_text: name,
      from: startTime ? +startOfDay(startTime) : null,
      to: endTime ? +endOfDay(endTime) : null,
      page: 1,
      size: 10,
      created_from: createdFrom ? +createdFrom : null,
      created_to: createdTo ? +createdTo : null,
    };
  }

  onExcelExport() {
    this.isExporting = true;
    const meta = {
      file_name: this.transloco.translate('appointments-report.filename'),
      sheets: [
        {
          title: this.transloco.translate('appointments-report'),
          tabName: this.transloco.translate('appointments-report.filename'),
          cols: [
            { header: this.transloco.translate('date'), name: 'start_date', type: TABLE_DATA_TYPES.DATE },
            { header: this.transloco.translate('time'), name: 'start_date', type: TABLE_DATA_TYPES.TIME },
            { header: this.transloco.translate('location'), name: 'site_name', type: '' },
            { header: this.transloco.translate('customer_no'), name: 'customer_code', type: '' },
            { header: this.transloco.translate('customer_name'), name: 'customer_name', type: '' },
            { header: this.transloco.translate('phone_number'), name: 'customer_phone', type: '' },
            { header: this.transloco.translate('address'), name: 'customer_address', type: '' },
            { header: this.transloco.translate('email'), name: 'customer_email', type: '' },
            { header: this.transloco.translate('booking_no'), name: 'booking_no', type: '' },
            { header: this.transloco.translate('status'), name: 'status', type: '' },
            { header: this.transloco.translate('hashtag'), name: 'tag_names', type: TABLE_DATA_TYPES.ARRAY },
            { header: this.transloco.translate('total'), name: 'total', type: TABLE_DATA_TYPES.CURRENCY },
            { header: this.transloco.translate('created_by'), name: 'employee_name', type: TABLE_DATA_TYPES.TEXT },
            { header: this.transloco.translate('booking_notes'), name: 'notes', type: '' },
            { header: this.transloco.translate('customer_notes'), name: 'customer_notes', type: '' },
            { header: this.transloco.translate('product_name'), name: 'product_name', type: '' },
            { header: this.transloco.translate('variant'), name: 'product_variant', type: '' },
            { header: this.transloco.translate('staff'), name: 'employee_name', type: '' },
            { header: this.transloco.translate('amount'), name: 'amount', type: TABLE_DATA_TYPES.CURRENCY },
          ],
        },
      ],
    };
    this.bookingService.downloadReport({
      ...this.buildRequest(),
      page: 1,
      size: 100000,
      meta,
    }).pipe(
      takeUntil(this.destroyed$),
      finalize(() => this.isExporting = false),
    ).subscribe(blob => saveAs(blob, `${meta.file_name}.xlsx`));
  }

  private updateLocationAndState(body: IAppointmentRequest) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'search_text', 'sites', 'categories', 'products', 'tags', 'customer_groups', status, 'created_from', 'created_to'],
      false,
    );
    ['sites', 'categories', 'products', 'tags', 'customer_groups'].forEach(key => query[key] = arrayToStringOrNull(body[key]));

    this.updateCurrentLocation({ queryParams: query });
  }

  private getAllParentColumns(): ITableColumn[] {
    return [
      {
        title: 'date',
        key: 'start_date',
        propName: 'start_date',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true,
      },
      {
        title: 'time',
        key: 'start_time',
        propName: 'start_date',
        dataType: TABLE_DATA_TYPES.TIME,
        defaultShow: true,
      },
      {
        title: 'location',
        key: 'site_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        locked: true,
      },
      {
        title: 'customer_no',
        key: 'customer_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'customer_name',
        key: 'customer_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.customerTmp,
      },
      {
        title: 'phone_number',
        key: 'customer_phone',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'address',
        key: 'customer_address',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'email',
        key: 'customer_email',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'booking_no',
        key: 'booking_no',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellStatus,
      },
      {
        title: 'hashtag',
        key: 'tag_names',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'total',
        key: 'total',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
      {
        title: 'created_by',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'booking_notes',
        key: 'notes',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'customer_notes',
        key: 'customer_notes',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
    ];
  }

  private getAllChildrenColumns(): ITableColumn[] {
    return [
      {
        title: 'product_name',
        key: 'product_name',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'variant',
        key: 'product_variant',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'staff',
        key: 'employee_name',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'amount',
        key: 'amount',
        defaultShow: true,
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
    ];
  }
}
