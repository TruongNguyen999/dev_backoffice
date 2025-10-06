import { STOCK_ORDER_STATUS } from '@bepos/models-v1';
export interface StockOrderVM {
  reference_code: string;
  name: string;
  note: string;
  parent_id: string;
  parent_code: string;
  supplier_id: string;
  warehouse_id: string;
  warehouse_name: string;
  to_warehouse_name: string;
  to_warehouse_id: string;
  transaction_category: string;
  transaction_type: string;
  transaction_date: Date
  discount_value: number;
  total: number;
  has_vat: boolean;
  vat: number;
  import_cost: number;
  pay_supplier: number;
  pay_supplier_money: number;
  supplier_pay: number;
  other_costs: number;
  expected_delivery_date: any;
  supplier_name: string;
  status: STOCK_ORDER_STATUS;
  status_name: string;
  site_id: string;
}

export type StockOrderForm = { [p in keyof StockOrderVM]: any };
