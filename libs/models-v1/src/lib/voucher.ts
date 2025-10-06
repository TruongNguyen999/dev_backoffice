import { IPageRequest } from './requests/page-request';

export enum VOUCHER_SOURCES {
  MARKETING = 'marketing',
  BEPOS = 'bepos',
}

export enum VOUCHER_TYPES {
  VOUCHER = 'voucher',
  SERVICE = 'service',
  DISCOUNT = 'discount',
}

export enum VOUCHER_STATUS {
  ACTIVE = 'active',
  REDEEMED = 'redeemed',
}

export interface IOverallVoucherRequestBody extends IPageRequest {
  sites: string[] | null;
  sources: VOUCHER_SOURCES[];
  from?: number;
  to?: number;
}

export interface IVoucherHistoryRequestBody extends IPageRequest {
  sites: string[] | null;
  status: VOUCHER_STATUS;
  expired: boolean;
  type: VOUCHER_TYPES;
  sources: VOUCHER_SOURCES[];
  from?: number;
  to?: number;
}

export interface IVoucherDetailRequestBody {
  id: string;
}

export interface IVoucherDetailItem {
  id: string | null;
  action: string | null;
  amount: string | null;
  customer_id: string | null;
  customer_name: string | null;
  created_at: string | null;
  site_id: string | null;
  site_name: string | null;
  employee_id: string | null;
  employee_name: string | null;
  order_id: string | null;
  sale_no: string | null;
}

export interface IVoucherDetail {
  id: string | null;
  code: string | null;
  customer_id: string | null;
  customer_name: string | null;
  discount_type: string | null;
  discount_value: string | null;
  expiry_on: string | null;
  price: string | null;
  product_id: string | null;
  product_name: string | null;
  product_price: string | null;
  type: string | null;
  status: string | null;
  promotion_id: string | null;
  promotion_name: string | null;
  source: string | null;
  created_at: string | null;
  created_by_order_id: string | null;
  created_by_sale_no: string | null;
  redeemed_by_order_id: string | null;
  redeemed_by_sale_no: string | null;
  redeemed_value: string | null;
  unused_value: string | null;
  items: IVoucherDetailItem[];
}
