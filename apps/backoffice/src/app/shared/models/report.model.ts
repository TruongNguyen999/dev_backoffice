/**
 * Interface for report response
 */
export interface IReportResponse<T = any, M = any> {
  rows: T[];
  meta: M;
}