export enum BOOKING_STATUS {
  ACCEPTED = 'accepted',
  ARRIVED = 'arrived',
  UNSCHEDULED = 'unscheduled',
  CANCELLED = 'cancelled',
  STARTED = 'started',
  NO_SHOW = 'noshow',
  COMPLETED = 'completed',
  PENDING = 'pending'
}

export enum BOOKING_SOURCES {
  ONLINE = 'online',
  IN_APP = 'inapp',
  MOBILE = 'mobile'
}

export interface IScheduleRequestBody {
  sites?: string[],
  employees?: string[],
  assigned_staff?: string[],
  technicians?: string[],
  status?: string[],
  tags?: string[],
  search_text?: string,
  from?: number,
  to?: number
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
}

export interface IReqBookableEmployees {
  site_id: string;
  product_id: string;
  start_date: number;
}

export interface IReqSaveBooking {
  id: string | null,
  site_id: string;
  customer_id: string;
  start_date: number,
  start_time: number,
  notes: string;
  tags: string[];
  items: IReqSaveBookingItem[];
}

export interface IReqCustomerPackages {
  customer_id: string;
}

export interface IReqSaveBookingItem {
  employee_id?: string;
  staff?: string[];
  price?: number;
  product_id?: string;
  quantity?: number;

  redeem_with_package_id?: string;
  redeem_with_package_item_id?: string;
}

export interface IReqBookingDetail {
  id: string;
}

export enum BOOKING_FLOWS {
  SERVICES = 'services',
  FROM_PACKAGE = 'from_package'
}

export interface IBooking {
  id?: string;
  status?: BOOKING_STATUS;
  items?: IBookingItem[];

  customer_id?: string;
  customer_name?: string;

  site_id?: string;
  source?: BOOKING_SOURCES;
  source_type?: string;
  notes?: string;

  tags?: string[];
  tag_names?: string[];

  start_date?: number;
  start_time?: number;

  booking_no?: string;

  created_by_employee_id?: string;
  created_by_employee_name?: string;

  flow?: BOOKING_FLOWS;
}

export interface IBookingItem {
  duration?: number;
  employee_id?: string;
  employee_name?: string;
  staff?: string[];
  price?: number;
  original_price?: number;
  product_id?: string;
  name?: string;
  type?: string;
  quantity?: number;
  is_exclusive_tax?: 0 | 1;
  quantity_string?: string;
  taxes?: any[];

  redeem_with_package_id?: string;
  redeem_with_package_item_id?: string;

  //for package
  checked?: boolean;
  id?: string;
  redeemed?: number;

  __is_new?: true;
}
