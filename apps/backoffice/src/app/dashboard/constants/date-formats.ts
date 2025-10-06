import { ReportTimeInterval } from '../models/reports/time-interval';

export const INTERVAL_DATE_FORMATS = {
  [ReportTimeInterval.Hour]: 'HH:mm',
  [ReportTimeInterval.Day]: 'PP',
  [ReportTimeInterval.Month]: 'MMM yyyy',
};

