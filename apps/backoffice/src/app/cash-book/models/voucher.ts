import { TransType } from '@bepos/models-v1';

export interface IVoucherFormItem {
  category: string;
  product: {
    value: string;
    label?: string;
  };
  quantity: number;
  price: number;
  amount: number;
}

export interface IVoucherForm {
  takings_id: string;
  amount: number;
  name: string
  type: TransType;
  dateTime: Date;
  paymentMethod: string;
  site_id: string;
  status: string;
  notes: string;
  is_new: boolean;
  active: boolean;
}
