import { IReportApiRequest } from '@bo/core/models';

export interface IRatingReportParams extends IReportApiRequest {
  sites: string[];
  sources: string[];
}

export interface ISiteReviewSummary {
  total_reviews: string;
  avg_rates: string;
  logo_url: string;
  id: string;
  name: string;
  address: string;
}
