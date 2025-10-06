export interface IReportResponse<T = any, M = any> {
  rows: T[];
  meta: M;
}

export interface IApiResponse<T = any, M = any> {
  error: any;
  msg: string;
  data: T;
  meta: M;
  warning: any;
}

export interface IReportApiRequest {
  from: number;
  to: number;
  sort_field?: string;
  sort_direction?: string;
  page: number;
  size: number;
}

export interface IMeta {
  total: 1;
  page: 1;
  limit: 100;
  totalPages: 1;
}
