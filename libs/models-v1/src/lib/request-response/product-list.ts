import { IPageRequest } from '../requests/page-request';
import { ISearchRequest } from '../requests/search-request';


export interface IProductListRequest extends IPageRequest, ISearchRequest {
  category_id?: string;
}

export interface IProductListResponse {
  _id: string;
  _name: string;
  _variant_values: string;
}

export interface ICanTrackStockProductListResponse {
  id: string;
  name: string;
  variant_values: string;
}

export interface IProductDetail {
  id: string;
  product_variant_id: string;
  name: string;
  code: string | null;
  type: string;
  barcode: string | null;
  images: string[];
  sale_price: number | null;
  cost_price: number | null;
  variants: any[];
  can_track_stock: boolean;
}
