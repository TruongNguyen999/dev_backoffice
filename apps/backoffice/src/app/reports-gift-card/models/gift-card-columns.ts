import { ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';

export const giftCardColumns: ITableColumn[] = [
  {
    title: 'company',
    key: '_company_name',
    dataType: TABLE_DATA_TYPES.TEXT,
    defaultShow: true
  },
  {
    title: 'location',
    key: '_site_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true
  },
  {
    title: 'balance',
    key: '_balance',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'adjusted',
    key: '_adjusted',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'topup',
    key: '_topup',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'redeemed',
    key: '_redeemed',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'credit',
    key: '_credit',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
  {
    title: 'debit',
    key: '_debit',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    defaultShow: true
  },
];
