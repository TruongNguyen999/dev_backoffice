import { TemplateRef } from '@angular/core';

export type IRenderFn = (
  row: IRowData,
  col: ITableColumn
) => string | string[] | ICellLinkData;

export enum TABLE_DATA_TYPES {
  TEXT = 'text',
  NUMBER = 'number',
  IMAGE = 'image',
  CURRENCY = 'currency',
  DATE = 'date',
  TIME = 'time',
  DATETIME = 'datetime',
  TAG = 'tag',
  PERCENT = 'percent',
  CUSTOM = 'custom',
  ARRAY = 'array',
  TEMPLATE = 'template',
  MONTH = 'month',
  QUARTER = 'quarter',
  DURATION = 'duration',
}

export interface IColumnHeader {
  template: TemplateRef<any>;
  context?: any;
}

export interface ITableColumn<K = any, P = any> {
  title: string;
  dyanmicTitle?: string | IColumnHeader;
  key: K; // unique id
  propName?: P; // property name
  dataType: TABLE_DATA_TYPES;
  width?: string | number;
  align?: 'left' | 'right' | 'center';
  fixed?: boolean | 'left' | 'right';
  locked?: boolean; // this column can not be remove
  order?: number; // the order of the column should be display on the table
  defaultShow?: boolean;
  render?: IRenderFn;
  templateRef?: TemplateRef<any>;
  headerTemplateRef?: TemplateRef<any>;
  totalTemplateRef?: TemplateRef<any>;
  maxWidth?: string; // TODO: move to meta
  meta?: {
    [key: string]: any;
  };
}
interface IRole {
  role_id: string;
  role_name: string;
}
export interface IRowData {
  [key: string]: any;
  roles?: IRole[];
  
}

export interface ICellLinkData {
  text?: string;
  routerLink?: string | string[] | any[];
  queryParams?: any;
}

export interface ICellData {
  data: ICellLinkData | string;
  colDef: ITableColumn;
  template?: {
    ref: TemplateRef<ICellContext>;
    context: ICellContext;
  };
  isRowTotal?: boolean;
  totalTemplate?: {
    ref: TemplateRef<ICellContext>;
    context: ICellContext;
  };
}

export interface IDisplayRowData<T = any> extends Array<T> {
}

export interface ITreeNodeData extends IRowData {
  key?: string;
  level?: number;
  expand?: boolean;
  children?: ITreeNodeData[];
  parent?: ITreeNodeData;
}

export interface IBaseNestedNodeData {
  key?: string;
  level?: number;
  expand?: boolean;
}

export interface INestedNodeData extends IBaseNestedNodeData {
  children?: IRowData[];
  parent?: INestedNodeData;
  rowData: IRowData;
}

export interface INestedNodeRowData extends IBaseNestedNodeData {
  children?: IDisplayRowData<ICellData>[];
  cellsData?: IDisplayRowData<ICellData>;
}

export interface ITreeNodeRowData extends ITreeNodeData {
  cellsData?: IDisplayRowData<ICellData>;
}

export interface ISortable {
  order?: number;
}

export function compareFnAsc(a: ISortable, b: ISortable) {
  return a.order - b.order;
}

export function compareFnDesc(a: ISortable, b: ISortable) {
  return b.order - a.order;
}

export interface ICellContext<T = any> {
  $implicit: T;
  row: IRowData;
  col: ITableColumn;
}

export interface ICustomRender {
  compareFn: (col: ITableColumn) => boolean;
  render: IRenderFn;
}

export interface ITableConfigLabel {
  left?: string;
  right?: string;
}

export const allOverallSalesColumns: ITableColumn[] = [
  {
    title: 'site_group',
    key: '_site_group_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true
  },
  {
    title: 'no_of_order',
    key: '_no_of_orders',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
    locked: true,
    defaultShow: true
  },
  {
    title: 'total_revenue',
    key: '_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
    locked: true,
    defaultShow: true
  },
  {
    title: 'percent_revenue',
    key: '_revenue_percent',
    dataType: TABLE_DATA_TYPES.PERCENT,
    align: 'right',
    locked: true,
    defaultShow: true
  },
  {
    title: 'net',
    key: '_net',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'no_of_return_items',
    key: '_returned_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'total_return',
    key: '_returned_revenue',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
  {
    title: 'total_discount',
    key: '_discount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'total_surcharge',
    key: '_surcharge',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'total_taxes',
    key: '_tax',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'total_coupon',
    key: '_discount_coupon',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'total_reward_discount',
    key: '_discount_reward',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_products',
    key: '_sold_product_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_products_revenue',
    key: '_sold_product_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_services',
    key: '_sold_service_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_services_revenue',
    key: '_sold_service_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_package',
    key: '_sold_package_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_package_revenue',
    key: '_sold_package_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_option_groups',
    key: '_sold_option_group_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_option_groups_revenue',
    key: '_sold_option_group_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_giftcard',
    key: '_sold_giftcard_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_giftcard_revenue',
    key: '_sold_giftcard_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_vouchers',
    key: '_sold_voucher_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_vouchers_revenue',
    key: '_sold_voucher_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'sold_topup',
    key: '_sold_topup_quantity',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'right',
  },
  {
    title: 'sold_topup_revenue',
    key: '_sold_topup_revenue',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'applied_reward',
    key: '_no_of_orders_applied_reward',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
];

export const allInventoryReportColumns: ITableColumn[] = [
  {
    title: 'image',
    key: '_image',
    dataType: TABLE_DATA_TYPES.IMAGE,
    // locked: true,
    // defaultShow: true
    // fixed: 'left'
  },
  {
    title: 'product',
    key: '_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true
    // fixed: 'left'
  },
  {
    title: 'sku_barcode',
    key: '_handle_id',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true
  },
  {
    title: 'unit',
    key: '_unit',
    dataType: TABLE_DATA_TYPES.TEXT
  },
  {
    title: 'retail_price',
    key: '_retail_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    locked: true,
    defaultShow: true
  },
  {
    title: 'avg_supply_price',
    key: '_avg_supply_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'site',
    key: '_sites',
    dataType: TABLE_DATA_TYPES.TAG,
    width: 220
  },
  {
    title: 'initial_stock',
    key: '_initial_stock_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'initial_stock_amount',
    key: '_initial_stock_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'new_stock',
    key: '_new_stock_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'new_stock_amount',
    key: '_new_stock_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'transfer_in',
    key: '_transfer_in_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'transfer_in_amount',
    key: '_transfer_in_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'sale_voided',
    key: '_sale_voided_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'sale_voided_amount',
    key: '_sale_voided_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'return',
    key: '_return_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'return_amount',
    key: '_return_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'sold',
    key: '_sold_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'sold_amount',
    key: '_sold_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'transfer_out',
    key: '_transfer_out_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'transfer_out_amount',
    key: '_transfer_out_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'damaged',
    key: '_damaged_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'damaged_amount',
    key: '_damaged_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'adjustment',
    key: '_adjustment_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'adjustment_amount',
    key: '_adjustment_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'others',
    key: '_others_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'others_amount',
    key: '_others_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'actual_stock',
    key: '_actual_stock_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'actual_stock_amount',
    key: '_actual_stock_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
  {
    title: 'final_stock',
    key: '_final_stock_qty',
    dataType: TABLE_DATA_TYPES.NUMBER,
    locked: true,
    defaultShow: true
  },
  {
    title: 'final_stock_amount',
    key: '_final_stock_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY
  },
];
