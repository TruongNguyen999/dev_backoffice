export interface ISaleDetailResponse {
  _id: string,
  _sale_no: string;
  _sale_date: string;
  _net: string;
  _discount: string;
  _discount_coupon: string;
  _discount_reward: string;
  _surcharge: string;
  _tips: string;
  _tax: string;
  _paid: string;
  _to_pay: string;
  _revenue: string;
  _notes: string;
  _customer_code: string;
  _customer_name: string;
  _customer_phone: string;
  _total: string;
  _items: {
    id: string;
    name: string;
    quantity: number;
    product_id: string;
    code: string;
    variant_values: string;
    bar_code: string;
    net: number;
    discount: number;
    discount_coupon: number;
    discount_reward: number;
    surcharge: number;
    tax: number;
    paid_by_voucher: number;
    paid_by_giftcard: number;
    revenue: number;
    notes: string;
  }[],
  _payments: {
    id: string;
    created_at: number;
    amount: number;
    payment_method: string;
    site_name: string;
  }[]
}
