import { ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';

export const allDiscountActiveColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'source',
    key: '_source',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'location',
    key: '_created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'discount_type',
    key: '_discount_type',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'center',
    defaultShow: true,
  },
  {
    title: 'discount_value',
    key: '_discount_value',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'expiry_on',
    key: '_expiry_on',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true,
  },
];

export const allDiscountRedeemedColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'source',
    key: '_source',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'redeemed_by_customer',
    key: '_redeemed_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'discount_type',
    key: '_discount_type',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    align: 'center',
    defaultShow: true,
  },
  {
    title: 'discount_value',
    key: '_discount_value',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'redeemed_at',
    key: '_redeemed_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'redeemed',
    key: '_redeemed_value',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'unused',
    key: '_unused_value',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
];

export const allServiceActiveColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'item',
    key: '_product_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'original_price',
    key: '_product_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'retail_price',
    key: '_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'expiry_on',
    key: '_expiry_on',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true,
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  }
];

export const allServiceRedeemedColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'item',
    key: '_product_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'redeemed_price',
    key: '_price',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'redeemed_at',
    key: '_redeemed_at',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
];

export const allVoucherActiveColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'amount',
    key: '_discount_value',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'expiry_on',
    key: '_expiry_on',
    dataType: TABLE_DATA_TYPES.DATE,
    defaultShow: true,
  },
];

export const allVoucherRedeemedColumns: ITableColumn[] = [
  {
    title: 'voucher_code',
    key: '_code',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'issued_date',
    key: '_created_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'customer',
    key: '_customer_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
  {
    title: 'amount',
    key: '_discount_value',
    dataType: TABLE_DATA_TYPES.NUMBER,
    defaultShow: true
  },
  {
    title: 'redeemed',
    key: '_redeemed_value',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'redeemed_at',
    key: '_redeemed_at',
    dataType: TABLE_DATA_TYPES.DATETIME,
    defaultShow: true
  },
  {
    title: 'sale_no',
    key: '_sale_no',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'unused',
    key: '_unused_value',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
];
