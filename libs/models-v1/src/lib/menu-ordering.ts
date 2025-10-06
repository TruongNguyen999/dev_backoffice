import { IPageRequest } from './requests/page-request';

export interface IMenuSection {
  id: string;
  name: string;
  sequence?: number;
  serviceHours: {
    [key: string]: IMenuServiceHour;
  };
  categories: IMenuCategory[];
}

export interface IMenuCategory {
  id: string;
  name: string;
  sequence: number;
  availableStatus: string;
  items: IMenuProduct[];
  isSpecial: boolean;
}

export interface IMenuProduct {
  id: string;
  name: string;
  sequence: number;
  availableStatus: string;
  price: number;
  originalPrice: number;
  photos: string[];
  modifierGroups: IMenuModifierGroup[];
  suggestedProductIds: string[];
}

export interface IMenuModifierGroup {
  id: string;
  name: string;
  sequence: number;
  availableStatus: string;
  selectionRangeMin: number;
  selectionRangeMax: number;
  modifiers: IMenuModifier[];
}

export interface IMenuModifier {
  id: string;
  name: string;
  sequence: number;
  availableStatus: string;
  price: number;
}

export interface IMenuServiceHour {
  openPeriodType: string;
  periods: {
    startTime: string;
    endTime: string;
  }[];
}

export interface IMenuOrdering {
  id: string;
  name: string;
  available_at_all_sites: number;
  available_at_sites: {
    [key: string]: number;
  };
  content: {
    sections: IMenuSection[];
  };
}

export interface ISearchMenuResponse {
  id: string;
  name: string;
  available_at_all_sites: boolean;
  available_at_sites: {
    id: string;
    name: string;
  }[];
}

export interface ISearchMenuRequest extends IPageRequest {
  search_text?: string;
}

export interface ISearchMenuSiteRequest extends IPageRequest {
  sites?: string[];
}

export interface ISearchMenuSiteResponse {
  id: string;
  name: string;
  menus: {
    source: string;
    menu_id: string;
    name: string;
  }[];
  online_tax?: {
    name: string;
    rate: 0;
  };
  location?: { city_code?: string; l?: number[] };
}
