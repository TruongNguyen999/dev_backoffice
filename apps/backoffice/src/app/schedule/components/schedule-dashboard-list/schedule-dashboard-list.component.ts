import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { DATE_PICKER_MODE, REPORT_IDS } from '@bo/schedule/constants/types';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';

@Component({
  selector: 'be-schedule-dashboard-list',
  templateUrl: './schedule-dashboard-list.component.html',
  styleUrls: ['./schedule-dashboard-list.component.scss']
})
export class ScheduleDashboardListComponent implements OnInit, OnDestroy {
  DATE_PICKER_MODE = DATE_PICKER_MODE;

  @Input() formGroup: FormGroup;

  @Input() rows: IRowData[] = [];
  @Input() rowTotal: IRowData = {};
  @Input() numberOfRows = 0;
  @Input() pageSize = 10;
  @Input() page = 1;
  @Input() isLoading = false;
  @Input() pickerMode: DATE_PICKER_MODE = DATE_PICKER_MODE.WEEK;

  @Output() changePage = new EventEmitter();
  @Output() changeWeek = new EventEmitter();

  allColumns: ITableColumn[] = [];

  readonly reportId = REPORT_IDS.SCHEDULE_LIST;

  @ViewChild('renderBookingNo', { static: true }) renderBookingNo: TemplateRef<ICellContext>;
  @ViewChild('renderStatus', { static: true }) renderStatus: TemplateRef<ICellContext>;
  @ViewChild('renderSource', { static: true }) renderSource: TemplateRef<ICellContext>;
  @ViewChild('renderCustomerName', { static: true }) renderCustomerName: TemplateRef<ICellContext>;

  get dateRange() {
    return this.formGroup.get('dateRange') as FormControl;
  }

  destroyed$ = new Subject<void>();

  constructor() { }

  ngOnInit() {
    this.allColumns = this.getAllColumns();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  gotoPage(page = 1) {
    this.changePage.emit(page);
  }

  onWeekChange() {
    this.changeWeek.emit();
  }

  changeMode(mode: DATE_PICKER_MODE) {
    this.pickerMode = mode;
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'booking_no',
        key: 'booking_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderBookingNo,
        defaultShow: true
      },
      {
        title: 'service',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'customer_name',
        key: 'customer_name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCustomerName,
        defaultShow: true
      },
      {
        title: 'employee',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'status',
        key: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderStatus,
        defaultShow: true
      },
      {
        title: 'start_date',
        key: 'start_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true
      },
      {
        title: 'end_date',
        key: 'end_date',
        dataType: TABLE_DATA_TYPES.DATETIME,
        defaultShow: true
      },
      {
        title: 'tags',
        key: 'tag_names',
        dataType: TABLE_DATA_TYPES.TAG,
        defaultShow: true
      },
      {
        title: 'source',
        key: 'source',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderSource,
        defaultShow: true
      },
    ]
  }
}
