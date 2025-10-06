import { IPageRequest } from "./models-v1";


export interface Zone {
  id?: string;
  name?: string;
  type?: 'location';
  available_to_book?: 0 | 1;
}

export interface ZoneHierarchy {
  _group_id?: string | null;
  _group_name?: string | null;
  _zones?: Zone[];
}



export interface IUpdateZoneParams {
  id: string;
  address?: string;
  name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_fax?: string;
  logo_url?: string;
  inapp_banners?: string[];
}

export interface IZoneList extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  type: string;
  channels: string[];
}