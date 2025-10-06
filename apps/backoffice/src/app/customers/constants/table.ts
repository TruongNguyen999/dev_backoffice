import { ICustomer } from '@bepos/models-v1';
import { ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';

export const crmColumnsDef: ITableColumn<keyof ICustomer>[] = [
  {
    title: 'customer_code',
    key: 'customer_code',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true,
  },
  {
    title: 'name',
    key: 'full_name',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    locked: true,
    defaultShow: true,
  },
  {
    title: 'email',
    key: 'email',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true,
  },
  {
    title: 'created_by_employee',
    key: 'created_by_employee',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true,
  },
  {
    title: 'address',
    key: 'address',
    dataType: TABLE_DATA_TYPES.TEXT,
    locked: true,
    defaultShow: true,
    maxWidth: '150px',
  },
  {
    title: 'group',
    key: 'group_name',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'source',
    key: 'source_name',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'phone_number',
    key: 'phone_number',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'birthday',
    key: 'birthday',
    dataType: TABLE_DATA_TYPES.DATE,
  },
  {
    title: 'created_at',
    key: 'created_at',
    dataType: TABLE_DATA_TYPES.DATE,
  },
  {
    title: 'site',
    key: 'created_at_site_name',
    dataType: TABLE_DATA_TYPES.TEXT,
  },
  {
    title: 'last_visit_at',
    key: 'last_visit_at',
    dataType: TABLE_DATA_TYPES.DATE,
  },
  {
    title: 'notes',
    key: 'notes',
    dataType: TABLE_DATA_TYPES.TEXT,
    maxWidth: '100px',
  },
  {
    title: 'tags',
    key: 'tag_names',
    dataType: TABLE_DATA_TYPES.ARRAY,
  },
  {
    title: 'loyalty_points',
    key: 'loyalty_points',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
  {
    title: 'no_of_sales',
    key: 'no_of_sales',
    dataType: TABLE_DATA_TYPES.NUMBER,
    align: 'right',
  },
  {
    title: 'sale_amount',
    key: 'sale_amount',
    dataType: TABLE_DATA_TYPES.CURRENCY,
    align: 'right',
  },
  {
    title: 'active',
    key: 'active',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
  },
  {
    title: 'is_beconnect_user',
    key: 'is_beconnect_user',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
  },
  {
    title: 'marketing_allowed',
    key: 'marketing_allowed',
    dataType: TABLE_DATA_TYPES.TEMPLATE,
    defaultShow: true,
  },
];
