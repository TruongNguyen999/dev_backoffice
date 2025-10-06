export interface IGiftCardHistoryBody {
  company_id?: string;
  code?: string;
  issuers?: string[];
  sites?: string[];
  employees?: string[];
  customers?: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IGiftCardExpiredBody {
  company_id?: string;
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IGiftCardDetail {
  id: string;
}

export interface IMyGiftCardAtMyStoreRequest {
  company_id?: string;
  current_site_id: string;
  actions: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IMyGiftCardAtOtherStoresRequest {
  company_id?: string;
  current_site_id: string;
  used_at_sites: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IOtherGiftCardAtMyStoreRequest {
  company_id?: string;
  current_site_id: string;
  seller_sites: string[];
  from: number;
  to: number;
  sort_field: string;
  sort_direction: string;
  page?: number;
  size?: number;
}

export interface IGiftCardDetailRequest {
  company_id: string;
  current_site_id: string | null;
  used_at_sites: string[] | null;
  seller_sites: string[] | null;
  from: number;
  to: number;
  page?: number;
  size?: number;
}
