import { IReportApiRequest } from "@bo/core/models";

export interface Order {
  id: string;
  order_no: string;
  site_id: string;
  customer_id?: string;
  subtotal: number;
  total: number;
  status: string;
  type: string;
  created_by_employee_id: string;
  created_at_site_id: string;
  created_at_server?: string;
  [key: string]: any;
}


export interface IOrdertListParams extends IReportApiRequest {
  search_text: string;
  customers: string[];
  sites: string[];
  employees: string[];
  active: boolean;
}

