import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CrmService } from '@bo/core/services/data';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { ICellContext, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { SaleVM } from '../../models/sale-vm';

@Component({
  selector: 'be-customer-sales-history',
  templateUrl: './customer-sales-history.component.html',
  styleUrls: ['./customer-sales-history.component.scss'],
})
export class CustomerSalesHistoryComponent implements OnInit {
  @ViewChild('dateTpl', { static: true })
  dateTpl: TemplateRef<ICellContext>;
  @ViewChild('timeTpl', { static: true })
  timeTpl: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleNo', { static: true })
  renderCellSaleNo: TemplateRef<ICellContext>;

  @Input() customer: CustomerVM;

  allColumns: ITableColumn<any, keyof SaleVM>[] = [];
  reportId = 'customer_sales_history';
  isLoading = false;
  rows: SaleVM[];
  numberOfRows: number;

  sales = [];

  constructor(
    private crmService: CrmService,
  ) {}

  ngOnInit() {
    this.allColumns = this.defineColumns();

    this.isLoading = true;
    this.crmService.getSales({
      customer_id: this.customer.id,
      is_onhold: false,
    }).subscribe(data => {
      this.rows = data.rows.map(SaleVM.fromApiModel);
      this.isLoading = false;
    })
  }

  private defineColumns(): ITableColumn<any, keyof SaleVM>[] {
    return [
      {
        title: 'site',
        key: 'siteName',
        propName: 'siteName',
        dataType: TABLE_DATA_TYPES.TEXT,
        locked: true,
        defaultShow: true,
      },
      {
        title: 'sale_no',
        key: 'code',
        propName: 'saleNo',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellSaleNo
      },
      {
        title: 'date',
        key: 'date',
        propName: 'date',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.dateTpl,
        defaultShow: true,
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
        title: 'notes',
        key: 'notes',
        propName: 'notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'total',
        key: 'total',
        propName: 'amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
      },
    ];
  }
}
