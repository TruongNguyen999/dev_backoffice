import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CrmService } from '@bo/core/services/data';
import { AppointmentVM } from '@bo/customers/models/appointment-vm';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { ICellContext, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';

@Component({
  selector: 'be-customer-appointments-history',
  templateUrl: './customer-appointments-history.component.html',
  styleUrls: ['./customer-appointments-history.component.scss']
})
export class CustomerAppointmentsHistoryComponent implements OnInit {

  @Input() customer: CustomerVM;

  @ViewChild('dateTpl', { static: true })
  dateTpl: TemplateRef<ICellContext>;
  @ViewChild('timeTpl', { static: true })
  timeTpl: TemplateRef<ICellContext>;
  @ViewChild('statusTpl', { static: true })
  statusTpl: TemplateRef<ICellContext>;

  allColumns: ITableColumn<any, keyof AppointmentVM>[] = [];
  reportId = 'customer_appointments_history';
  isLoading = false;
  rows: any[];
  numberOfRows: number;

  appointments = [];

  constructor(
    private crm: CrmService,
  ) { }

  ngOnInit() {
    this.allColumns = this.defineColumns();

    this.isLoading = true;
    this.crm.getBookings({
      customer_id: this.customer.id,
      to: new Date().getTime(),
    }).subscribe(data => {
      this.rows = data.rows.map(AppointmentVM.fromApiModel);
      this.isLoading = false;
    })
  }

  private defineColumns(): ITableColumn<any, keyof AppointmentVM>[] {
    return [
      {
        title: 'site',
        key: 'siteName',
        propName: 'siteName',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        locked: true,
        defaultShow: true
      },
      {
        title: 'date',
        key: 'date',
        propName: 'date',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.dateTpl,
        defaultShow: true
      },
      {
        title: 'time',
        key: 'time',
        propName: 'date',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.timeTpl,
        defaultShow: true,
      },
      {
        title: 'service',
        key: 'service',
        propName: 'productName',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'employee',
        key: 'employeeName',
        propName: 'employeeName',
        dataType: TABLE_DATA_TYPES.TEXT,
      },
      {
        title: 'total',
        key: 'amount',
        propName: 'amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
      },
      {
        title: 'status',
        key: 'status',
        propName: 'status',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.statusTpl,
      }
    ];
  }

}
