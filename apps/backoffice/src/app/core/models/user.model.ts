export interface CurrentUser {
  uid: string;
  email: string;
  phone: string;
  employee_id: string;
  company_id: string;
  customer_id?: string | null;
  is_admin: boolean;
  is_super_admin: boolean;
  [key: string]: any;
}
