import { IPageRequest } from './requests/page-request';

export interface IStaffListParams extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  sites: string[];
  roles: string[];
  active: boolean;
}

export interface IRole {
  id?: string;
  name: string;
  //active: 0 | 1;
  //permissions?: string[];
  description?: string;
}

export interface ISelectedWorkingCell {
  employeeId: string;
  date: Date;
  employeeName: string;
  siteId: string;
  shifts?: ITimeShift[];
}

export interface ITimeShift {
  start_at: number;
  end_at: number;
}

export enum COMMISSION_APPLY_TYPES {
  NONE = 'none',
  REVENUE = 'revenue',
  RECEIVED_AMOUNT = 'received_amount',
  SERVICE = 'service',
  CATEGORY = 'category',
  PRODUCT = 'product',
  PACKAGE = 'package',
  COMBO = 'combo'
}

export enum COMMISSION_CALCULATION_METHOD {
  STRAIGHT = 'straight',
  GROSS = 'gross',
  TIERED = 'tiered'
}

export enum REVENUE_CALCULATED_ON {
  INDIVIDUAL = 'individual',
  SINGLE_LOCATION = 'single_location',
  ALL_LOCATION = 'all_location'
}

export enum COMMISSION_CALCULATED_BY {
  AMOUNT = 'amount',
  PERCENT = 'percent'
}

export interface ICommission {
  apply_on_categories: 0 | 1;
  apply_on_combos: 0 | 1;
  apply_on_packages: 0 | 1;
  apply_on_products: 0 | 1;
  apply_on_services: 0 | 1;
  apply_type: COMMISSION_APPLY_TYPES;
  calculated_on_salary: 0 | 1;
  calculation_by: COMMISSION_CALCULATED_BY;
  calculation_method: COMMISSION_CALCULATION_METHOD;
  commission_levels: {
    commission_amount?: number,
    service_id?: string,
    site_id?: string,
    target_amount?: number;
    type: string;
  }[];
  name: string;
  origin_id: string;
  revenue_calculated_by: string;
  id?: string;
}
