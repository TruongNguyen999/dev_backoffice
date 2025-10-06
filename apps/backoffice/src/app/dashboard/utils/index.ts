import { differenceInDays } from 'date-fns';
import { INTERVAL_DATE_FORMATS } from '../constants/date-formats';
import { ReportTimeInterval } from '../models/reports/time-interval';

export function getDateFormatForInterval(interval: ReportTimeInterval) {
  return INTERVAL_DATE_FORMATS[interval] || 'PP';
}

export function getIntervalForRange(from: Date | number, to: Date | number): ReportTimeInterval {
  const diff = differenceInDays(to, from);

  if (diff >= 364) {
    return ReportTimeInterval.Month;
  }

  if (diff >= 89) {
    return ReportTimeInterval.Month;
  }

  if (diff === 0) {
    return ReportTimeInterval.Hour;
  }

  return ReportTimeInterval.Day;
}
