export interface IReportResponse<T = any, M = any> {
  rows: T[];
  meta: M;
}

export interface IReportApiRequest {
  from: number;
  to: number;
  sort_field?: string;
  sort_direction?: string;
  page: number;
  size: number;
}
