import { IReportApiRequest } from '@bo/core/models';

export interface IApiLogsReportParams extends IReportApiRequest {
  types: string[];
  funcs: string[];
  search_text: string;
}
