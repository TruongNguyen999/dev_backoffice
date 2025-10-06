export interface ICashBookHistoryBody {
  company_id?: string;
  sites: string[] | null;
  employees: string[];
  types: string[];
  trans_no?: string;
  payment_methods?: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page: number;
  size: number;
}

export enum TransType {
  Debit = 'debit',
  Credit = 'credit',
}

export enum VoucherState {
  Finalized = 'finalized',
  Unfinalized = 'unfinalized',
}

export enum TransSource {
  Takings = 'takings',
  Manual = 'manual',
}

export interface IVoucherItem {
  id?: string;
  trans_id?: string;

  category_id?: string;
  category_name?: string;

  product_id?: string;
  product_name?: string;

  price?: number;
  quantity?: number;

  amount?: number;
}

export interface ICashBookVoucher {
  id?: string;
  name?: string;
  takings_id: string;
  site_id: string;
  type: TransType;
  status: string;
  notes: string;
  amount:number,
  is_new: boolean,
  active: boolean,
  dateTime?: Date,
  paymentMethod: string
}

export interface IReconciliationItem {
  id: string;
  taking_id: string;
  payment_method_id: string;
  payment_amount: number;
  tip_amount: number;
  movein_amount: number;
  moveout_amount: number;
  refund_amount: number;
  recorded: number;
  counted: number;
  total: number;
  difference: number;
  payment_method_name: string;
  payment_method_type: string;
}

export interface ICashUpItem {
  amount: number;
  cash_name: string;
  id: string;
  quantity: number;
  taking_id: string;
}

export interface IReconciliation {
  id: string;
  site_id: string;
  site_name: string;
  takings_no: string;
  first_sale_at: string;
  last_sale_at: string;
  finalized_at: string;
  employee_id: string;
  employee_name: string;
  next_day_float: string;
  created_at: string;
  payments: IReconciliationItem[];
  cashup?: {
    items: ICashUpItem[];
    total: number;
  };
  non_cash: {
    items: IReconciliationItem[];
    total: number;
    counted: number;
    difference: number;
    recorded: number;
  };
  cash: IReconciliationItem;
  giftcard: IReconciliationItem;
  voucher: IReconciliationItem;
  total: number;
}

export interface ICashBookDetailItem {
  id: string;
  trans_id: string;
  category_id: string;
  product_id: string;
  price: number;
  quantity: number;
  amount: number;
  product_name: string;
  category_name: string;
}

export interface ICashBookDetail {
  id: string;
  trans_date: string;
  site_id: string;
  site_name: string;
  site_address: string;
  created_by_employee_id: string;
  employee_name: string;
  trans_source: string;
  type: string;
  trans_type: string;
  trans_no: string;
  trans_desc: string;
  trans_method_id: string;
  payment_method: string;
  person_in_charge: string;
  trans_amount: string;
  credit: string;
  debit: string;
  notes: string;
  state: string;
  trans_source_id: string;
  items: ICashBookDetailItem[];
  created_at: string;
}
