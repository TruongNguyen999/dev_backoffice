import {
  ACTIVITY_DURATIONS,
  ACTIVITY_OUT_COMES,
  ACTIVITY_TYPES,
} from '@bepos/models-v1';
import { IReportApiRequest } from '.';

export interface IReqParamsAppointmentsHistory {
  customer_id: string;
  from?: number | null;
  to?: number | null;
}

export interface IReqParamsSalesHistory {
  customer_id: string;
  is_onhold: boolean;
  from?: number | null;
  to?: number | null;
}

export interface IReqParamsTopProducts {
  customer_id: string;
  limit: number;
}

export interface IReqParamsActivities {
  customer_id: string;
  type?: ACTIVITY_TYPES | null;
}

export interface IReqParamsCreateActivity {
  id?: string;
  type?: ACTIVITY_TYPES;
  duration?: ACTIVITY_DURATIONS;
  call_out?: ACTIVITY_OUT_COMES;
  actual_date_time?: number;
  title?: string;
  discussion?: string;
  next_action?: string;
  customer_id?: string;

  deleted?: 0 | 1;
  active?: 0 | 1;
}

export interface IReqParamsCreateNextAction {
  name?: string;
  notes?: string;
  id?: string;
}

export interface ICustomerExtendedFields {
  use_extra_customer_fields: 0 | 1;
  fields: { label: string; name: string }[];
}

export interface ICustomerRequest {
  id?: string;

  loyalty_enabled?: 0 | 1;
  loyalty_points?: number;
  sale_loyalty_points: {
    [key: string]: number;
  };
  photo_url?: string;
  total_paid_amount: number;
  total_receivable_amount: number;

  first_name?: string;
  mid_name?: string;
  last_name?: string;

  dob?: number;
  gender?: string;
  mobile_phone?: number | string;
  formatted_phone_number?: string;

  created_at?: number;
  modified_at?: number;
  last_purchased_at?: number;

  email?: string;
  company_name?: string;
  group_id?: string;

  photos?: { [p: string]: any };

  suburb?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country_code?: string;
  street_address?: string;

  customer_code?: string;
  tags?: string[];
  tag_names?: string[];
  source_id?: string;

  notes?: string;
  active?: string;

  extra_1?: string;
  extra_2?: string;
  extra_3?: string;
  extra_4?: string;
  extra_5?: string;
  extra_6?: string;
  extra_7?: string;
  extra_8?: string;
  extra_9?: string;
  extra_10?: string;
}

export interface ICustomerCareActivitiesParams extends IReportApiRequest {
  sites: string[];
  search_text: string;
  types: string[];
  outcomes: string[];
  next_actions: string[];
  customers: string[];
}
