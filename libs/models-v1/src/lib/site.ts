import { IPageRequest } from "./models-v1";


export interface Site {
  id?: string;
  name?: string;
  type?: 'location';
  available_to_book?: 0 | 1;
  operation_status?: OPERATION_STATUS;
  location?: GeoLocation;
}

export interface SiteHierarchy {
  _group_id?: string | null;
  _group_name?: string | null;
  _sites?: Site[];
}

export enum OPERATION_STATUS {
  OPENED = 'opened',
  OPENING = 'opening',
}

export interface GeoLocation {
  g?: string;
  l?: number[];
  province?: string;
  country?: {
    code: string;
    name: string;
  };
}

export interface IUpdateSiteParams {
  id: string;
  address?: string;
  name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_fax?: string;
  logo_url?: string;
  inapp_banners?: string[];
}

export interface ISiteList extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  type: string;
  channels: string[];
}