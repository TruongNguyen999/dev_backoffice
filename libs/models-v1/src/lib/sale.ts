import { IReportApiRequest } from '@bo/core/models';
import { IPageRequest } from './requests/page-request';

export interface IOverallSaleReportBody extends IReportApiRequest {
  company_id?: string;
  sites: string[] | null;
  from_time?: number;
  to_time?: number;
  tz?: string;
  is_include_gc?: boolean;
}

export interface ISaleReportBySiteBody {
  site_id: string;
  from?: number;
  page?: number;
  to?: number;
  size?: number;
  is_include_gc: boolean;
}

export interface ISaleDetailBody {
  company_id?: string;
  id: string;
  tz?: string;
  from?: number;
  to?: number;
  is_include_gc: boolean;
}

export interface ISaleReportByTypeBody {
  site_id: string;
  type?: string;
  from?: number;
  page?: number;
  to?: number;
  size?: number;
  is_include_gc: boolean;
}

export interface ISaleReportByProductBody {
  product_id: string;
  site_id: string;
  from?: number;
  page?: number;
  to?: number;
  size?: number;
  is_include_gc: boolean;
}

export interface IVoidedSaleReportBody {
  company_id: string;
  sites: string[] | null;
  from?: number;
  to?: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
  is_return_item?: boolean;
}

export interface IOnHoldSalesReportBody {
  company_id?: string;
  sites: string[] | null;
  from?: number;
  to?: number;
}

export enum OnHoldType {
  OnAccount = 'onaccount',
  Layby = 'layby',
}

export interface IOnHoldSalesByTypeReportBody {
  company_id?: string;
  from?: number;
  to?: number;
  site_id: string;
  onhold_type: OnHoldType;
  page?: number;
  size?: number;
}

export interface ISalesByCustomerReportBody {
  company_id?: string;
  sites?: string[];
  from: number;
  to: number;
  from_time: number;
  to_time: number;
  customers: string[];
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IPaidByCustomerReportBody {
  customer_id: string;
  sites: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page: number;
  size: number;
}

export interface ISaleHistoryReportBody {
  company_id?: string;
  search_text?: string;
  sites?: string[];
  customers: string[];
  employees: string[];
  status: string[];
  adjustments?: string[];
  from: number;
  to: number;
  from_time: number;
  to_time: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
  order_types: string[];
  sources?: string[];
  source_types?: string[];
}

export interface ISaleAdjustmentReportBody {
  company_id?: string;
  sites?: string[];
  adjustments?: string[];
  from: number;
  to: number;
  page?: number;
  size?: number;
}

export enum INTERVAL_TYPES {
  DAY = 'day',
  MONTH = 'month',
  QUARTER = 'quarter',
}

export enum ONLINE_ORDER_STATUS {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  CANCELLED = 'cancelled',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  DELIVERING = 'delivering',
  DELIVERED = 'delivered',
  SUBMITTED = 'submitted',
  FAILED_TO_DELIVERED = 'failed_to_delivered',
}

export enum ORDER_STATUS {
  COMPLETED = 'completed',
  FINALIZED = 'finalized',
  ONACCOUNT = 'onaccount',
  PENDING = 'pending',
  ONHOLD = 'onhold',
  DRAFT = 'draft',
}

export interface ISaleByIntervalRequestBody extends IPageRequest {
  sites: string[] | null;
  interval: INTERVAL_TYPES;
  from: number;
  to: number;
}

export interface IOnlineOrder extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  products: string[];
  sites: string[];
  customer_groups: string[];
  source: string[];
  tags: string[];
  handle_status: string[];
  order_status: string[];
}

export const ORDER_STATUS_EXCLUDE_LAY_BY = 'onaccount,completed,finalized';

export interface ISalesByCategoryRequestBody extends IPageRequest {
  sites: string[] | null;
  categories: string[] | null;
  include_multi: boolean;
  from: number;
  to: number;
}

export interface ISalesByCategoryDetailRequestBody extends IPageRequest {
  sites: string[] | null;
  categories: string[] | null;
  is_multi: boolean;
  from: number;
  to: number;
}

export interface ISaleByStaff extends IPageRequest {
  from: number;
  to: number;
  sites: string[];
  employees: string[];
  page: number;
  size: number;
}

export interface IServiceByStaff extends IPageRequest {
  sites: Array<string>;
  categories: Array<string>;
  services: Array<string>;
  customers: Array<string>;
  assigned_staff: Array<string>;
  technicians: Array<string>;
  from: number;
  to: number;
  sort_field?: string;
  sort_direction?: string;
  page: number;
  size: number;
  types: Array<string>;
  status: Array<string>;
}

export interface IServiceByCustomer extends IPageRequest {
  sites: Array<string>;
  categories: Array<string>;
  services: Array<string>;
  customers: Array<string>;
  from: number;
  to: number;
}

export interface IOrderItem {
  id: string;
  name: string;
  modifiers: any[];
  options: any[];
  variant_values: string[];
}
