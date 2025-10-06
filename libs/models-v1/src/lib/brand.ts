import { IPageRequest } from "./models-v1";


export interface Brand {
  id?: string;
  name?: string;
  type?: 'location';
  available_to_book?: 0 | 1;
}

export interface BrandHierarchy {
  _group_id?: string | null;
  _group_name?: string | null;
  _brands?: Brand[];
}



export interface IUpdateBrandParams {
  id: string;
  address?: string;
  name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_fax?: string;
  logo_url?: string;
  inapp_banners?: string[];
}

export interface IBrandList extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  type: string;
  channels: string[];
}