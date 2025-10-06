import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, INestedNodeData, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';

@Component({
  selector: 'be-sale-by-category-nested-table',
  templateUrl: './sale-by-category-nested-table.component.html',
  styleUrls: ['./sale-by-category-nested-table.component.scss']
})
export class SaleByCategoryNestedTableComponent implements OnInit {
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;

  @ViewChild('renderCellDetail', { static: true }) renderCellDetail: TemplateRef<ICellContext>;

  @Input() rows: IRowData[] = [];
  @Input() isLoading = true;
  @Input() numberOfRows = 0;
  @Input() rowTotal: IRowData;
  @Input() queryParams = {
    sites: null,
    from: null,
    to: null
  };

  @Input() sortField: string;
  @Input() sortDirection: string;

  @Output() onSort = new EventEmitter<{ key: string; direction: string }>();

  allColumns: ITableColumn[] = [];
  childColumns: ITableColumn[] = [];
  readonly reportId = REPORT_IDS.SALES_BY_CATEGORY;

  constructor() { }

  ngOnInit() {
    this.allColumns = this.getAllColumns();
    this.childColumns = this.getChildColumns();
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'category',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
        templateRef: this.renderCellDetail
      },
      {
        title: 'net',
        key: 'net',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'discount_amount',
        key: 'discount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'coupon',
        key: 'discount_coupon',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'reward_discount',
        key: 'discount_reward',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'revenue',
        key: 'revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'percent_revenue',
        key: 'revenue_percent',
        dataType: TABLE_DATA_TYPES.PERCENT,
        defaultShow: true
      },
      {
        title: 'quantity',
        key: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'surcharge',
        key: 'surcharge',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'tax',
        key: 'tax',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
    ];
  }

  private getChildColumns(): ITableColumn[] {
    return [
      {
        title: 'image',
        key: 'image_url',
        dataType: TABLE_DATA_TYPES.IMAGE,
        defaultShow: true
      },
      {
        title: 'product_name',
        key: 'product_name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'variant',
        key: 'variant_values',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'barcode',
        key: 'bar_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'code',
        key: 'product_code',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true
      },
      {
        title: 'quantity',
        key: 'quantity',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true
      },
      {
        title: 'net',
        key: 'net',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'discount_amount',
        key: 'discount',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'coupon',
        key: 'discount_coupon',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'reward_discount',
        key: 'discount_reward',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'revenue',
        key: 'revenue',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'surcharge',
        key: 'surcharge',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
      {
        title: 'tax',
        key: 'tax',
        dataType: TABLE_DATA_TYPES.CURRENCY,
        defaultShow: true
      },
    ]
  }
}
