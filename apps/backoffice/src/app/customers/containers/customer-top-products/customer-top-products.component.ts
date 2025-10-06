import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CrmService } from '@bo/core/services/data';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { ICellContext, INestedNodeData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { ProductItem, ProductVM } from '../../models/product-vm';

@Component({
  selector: 'be-customer-top-products',
  templateUrl: './customer-top-products.component.html',
  styleUrls: ['./customer-top-products.component.scss']
})
export class CustomerTopProductsComponent implements OnInit {
  @ViewChild('dateTimeTpl', { static: true }) dateTimeTpl: TemplateRef<ICellContext>;
  @ViewChild('renderCellSaleNo', { static: true }) renderCellSaleNo: TemplateRef<ICellContext>;

  @Input() customer: CustomerVM;

  allColumns: ITableColumn<any, keyof ProductVM>[] = [];
  childColumns: ITableColumn<any, keyof ProductItem>[] = [];
  reportId = 'customer_top_products';
  isLoading = false;
  rows: INestedNodeData[];
  numberOfRows: number;

  constructor(
    private crmService: CrmService,
  ) { }

  ngOnInit() {
    this.allColumns = this.defineColumns();
    this.childColumns = this.defineChildColumns();

    this.isLoading = true;
    this.crmService.getTopProducts({
      customer_id: this.customer.id,
      limit: 10,
    }).subscribe(data => {
      this.rows = data.rows.map(item => {
        const { _items, ...rest } = item;
        return {
          children: _items,
          rowData: ProductVM.fromApiModel(rest)
        }
      });
      this.isLoading = false;
    })
  }

  private defineColumns(): ITableColumn<any, keyof ProductVM>[] {
    return [
      {
        title: 'product_name',
        key: 'product_name',
        propName: 'productName',
        dataType: TABLE_DATA_TYPES.TEXT,
        locked: true,
        defaultShow: true,
      },
      {
        title: 'first_sale_at',
        key: 'first_sale_at',
        propName: 'firstSaleDate',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.dateTimeTpl,
        defaultShow: true,
      },
      {
        title: 'last_sale_at',
        key: 'last_sale_at',
        propName: 'lastSaleDate',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.dateTimeTpl,
        defaultShow: true,
      },
      {
        title: 'quantity',
        key: 'quantity',
        propName: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
      },
      {
        title: 'total',
        key: 'total',
        propName: 'amount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        locked: true,
        defaultShow: true,
      },
    ];
  }

  private defineChildColumns(): ITableColumn<any, keyof ProductItem>[] {
    return [
      {
        title: 'employee',
        key: 'employee_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
        propName: 'employee_name'
      },
      {
        title: 'sale_no',
        key: 'sale_no',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellSaleNo,
        defaultShow: true,
        propName: 'sale_no'
      },
      {
        title: 'quantity',
        key: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
        propName: 'quantity'
      },
      {
        title: 'revenue',
        key: 'revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true,
        propName: 'revenue'
      }
    ]
  }
}
