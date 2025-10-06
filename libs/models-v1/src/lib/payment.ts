export interface IPaymentRequestBody {
  company_id?: string;
  sites?: string[];
  payment_methods?: string[];
  from: number;
  to: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
}
