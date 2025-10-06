import { IPageRequest } from "./models-v1";


export interface Warehouse {
  id?: string;
  name?: string;
  type?: 'location';
  available_to_book?: 0 | 1;
}

export interface WarehouseHierarchy {
  _group_id?: string | null;
  _group_name?: string | null;
  _warehouses?: Warehouse[];
}




export interface IUpdateWarehouseParams {
  id: string;
  address?: string;
  name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_fax?: string;
  logo_url?: string;
  inapp_banners?: string[];
}

export interface IWarehouseList extends IPageRequest {
  from: number;
  to: number;
  search: string;
  type: string;
  channels: string[];
}