import { IPageRequest } from '@bepos/models-v1';

export interface INewsRequest extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  categories: string[]
}

export enum POST_TYPE {
  URL = 'url',
  HTML = 'html'
}

export interface ICreateAndClearValidator {
  name: string;
  type: 'add' | 'clear',
  validator?: any
}

export interface IPost {
  category_id: string;
  company_id: string;
  description: {
    en: string;
    vi: string;
  },
  display_order: number;
  id: string;
  image: string;
  status: string;
  type: string;
  url: {
    en: string;
    vi: string
  };
  content: {
    en: string;
    vi: string;
  }
}

export interface INewsCategory {
  company_id: string;
  title: {
    en: string;
    vi: string;
  },
  template: string;
  display_order: number;
  id: string
}
