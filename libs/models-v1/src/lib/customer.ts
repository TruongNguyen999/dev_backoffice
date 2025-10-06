export interface ICustomer {
  id: string;
  customer_code: null | string;
  group_name: null | string;
  name: string;
  source_name: null | string;
  email: null | string;
  phone_number: string;
  address: string;
  birthday: null | string;
  notes: null | string;
  tag_names: string[] | null;
  loyalty_points: string;
  sale_amount: null | string;
  created_at: string;
  last_visit_at: null | string;
  no_of_rows: string;
  no_of_sales: null | string;
  active: null | boolean;
  is_beconnect_user: null | boolean;
  marketing_allowed: null | boolean;
  created_by_employee: null | string;
  first_name: string;
  last_name: string;
  mid_name: string;
  created_at_site_name: null | string;
  full_name: string;
}

export enum ACTIVITY_TYPES {
  EMAIL = 'Email',
  MEETING = 'Meeting',
  CALL = 'Call',
  SOCIAL = 'Social',
  TODO = 'Todo',
}

export enum ACTIVITY_DURATIONS {
  LessThan15mins = '<= 15 mins',
  LessThan30mins = '<= 30 mins',
  LessThan01hour = '<= 01 hour',
  LessThan02hours = '<= 02 hours',
  MoreThan02hours = '> 02 hours',
}

export enum ACTIVITY_OUT_COMES {
  NoAnswer = 'NoAnswer',
  WrongNumber = 'WrongNumber',
  Busy = 'Busy',
  Declined = 'Declined',
  Connected = 'Connected',
  None = 'None',
}

export interface ICrmActivity {
  id?: string;
  actual_date_time?: number;
  type?: ACTIVITY_TYPES;
  title?: string;
  discussion?: string;
  channel?: string;
  next_action?: string;
  duration?: ACTIVITY_DURATIONS;
  call_out?: ACTIVITY_OUT_COMES;
  modified_at_server?: number;
}
