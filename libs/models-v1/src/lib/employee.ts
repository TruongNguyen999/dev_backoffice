import { IPageRequest } from './models-v1';

export interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  mid_name: string;
  email?: string;
  phone?: string;
}
