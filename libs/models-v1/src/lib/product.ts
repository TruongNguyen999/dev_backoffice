import { IReportApiRequest } from '@bo/core/models';
import { IOptionGroup } from './inventory';

export interface IPerformanceProductBody {
  company_id?: string;
  tz?: string;
  page?: number;
  size?: number;
  name?: string;
  sites?: string[] | null;
  categories?: string[] | null;
  attributes?: string[] | null;
  sort_field?: string;
  sort_direction?: 'asc' | 'desc';
  type: string;
}

export interface IProductListParams extends IReportApiRequest {
  search_text: string;
  categories: string[];
  sites: string[];
  types: string[];
  active: boolean;
}


export enum PRODUCT_TYPE {
  PRODUCT = 'product',
  SERVICE = 'service',
  COMBO = 'combo',
  PACKAGE = 'package',
  RECIPE = 'recipe',
  MODIFIER = 'modifier',
  GIFTCARD = 'giftcard',
  TOPUP = 'topup',
}

export class ProductTypeConstants {
  static list(): { key: string; label: string }[] {
    return [
      { key: PRODUCT_TYPE.PRODUCT, label: 'product_type.product'},
      { key: PRODUCT_TYPE.SERVICE, label: 'product_type.service'},
      { key: PRODUCT_TYPE.COMBO, label: 'product_type.combo'},
      // { key: PRODUCT_TYPE.PACKAGE, label: 'product_type.package'},
      // { key: PRODUCT_TYPE.RECIPE, label: 'product_type.recipe'},
      // { key: PRODUCT_TYPE.MODIFIER, label: 'product_type.modifier'},
      // { key: PRODUCT_TYPE.GIFTCARD, label: 'product_type.giftcard'},
      // { key: PRODUCT_TYPE.TOPUP, label: 'product_type.topup'},
    ];
  }
  static getLabelKey(key: string): string {
    const found = ProductTypeConstants.list().find(function (item) {
      return item.key === key;
    });
    return found ? found.label : key;
  }
}

export interface IProduct {
  id: string;
  name: string;
  price: number;
  image_url: string;
  type: string;
  option_groups: { [key: string]: IOptionGroup };
  items: IProduct[];
}
