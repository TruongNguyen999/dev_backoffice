import {
  STOCK_ORDER_FLOWS,
  STOCK_ORDER_TYPES,
} from '@bo/inventory/constants/inventory';
import { STOCK_ORDER_STATUS } from '../inventory';

type TimestampNumber = number;

export interface ISaveStockOrderRequest {
  id?: string;

  order_no?: string;
  ref?: string;

  total_amount?: number;
  order_qty?: number;

  from_site_id?: string;
  to_site_id?: string;

  type?: STOCK_ORDER_TYPES;

  deliver_due?: TimestampNumber;

  company_id?: string;
  site_id?: string;

  flow?: 'internal' | 'external';

  items?: ISaveStockOrderRequestItem[];
}

export interface ISaveStockOrderRequestItem {
  to_site_stock?: number;
  parent_product_id?: null;
  previous_qty?: number;
  supply_price?: number;
  status?: string;
  total?: number;
  to_receive?: number;
  action?: string;
  from_site_stock?: number;
  product_id?: string;
  site_id?: string;
  quantity?: number;
  sum_stock_on_hand?: number;
  type?: string;
  cost?: number;
}

export interface IStockOrderDetailsResponse {
  id: string;
  order_no: string;
  ref: string;
  status: STOCK_ORDER_STATUS;
  deliver_due: string;
  from_site_id: string;
  from_site_name: string;
  to_site_id: string;
  to_site_name: string;
  created_at: string;
  created_by: string;
  modified_at: string;
  items: IStockOrderDetailItem[];
  flow: STOCK_ORDER_FLOWS;
  sync_completed: boolean;
}

export interface IStockOrderDetailItem {
  id?: string;
  product_id: string;
  product_name: string;
  product_code: string;
  type: string;
  note: null | string;
  unit: null | string;
  custom_quantity: number;
  cost_price: number;
  discount: number;
  vat: number;
  request_quantity?: number;
}

export interface IStockInfoOfProduct {
  _product_id: string;
  _image_url: string;
  _product_name: string;
  _variant: string;
  _bar_code: string | null;
  _unit: string | null;
  _supply_price: string;
  _stock_on_hand: string;
  _allocated: string;
  _available: string;
  _save_supply_price: number;
}
