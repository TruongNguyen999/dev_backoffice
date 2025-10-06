import { IPageRequest } from './page-request';

export interface ICustomerRequest extends IPageRequest {

  company_id: string;

  sites: string[] | null;

  created_from: null;
  created_to: null;

  // Age
  dob_from: null;
  dob_to: null;

  birthday_from: null;
  birthday_to: null;

  last_booking_from: null;
  last_booking_to: null;

  loyalty_points_from: null;
  loyalty_points_to: null;

  number_of_sales_from: null;
  number_of_sales_to: null;

  sale_amount_from: null;
  sale_amount_to: null;

  last_visit_from: null;
  last_visit_to: null;

  tags: null;
  employees: null;

  search_text: string;

  is_beconnect_user?: boolean;
  marketing_allowed? : boolean;
  active?: boolean;
  genders: Array<string>;
  sources: Array<string>;
  groups: Array<string>;
  area: string;

  booked_locations: Array<string>
}
