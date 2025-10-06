import {
  differenceInDays,
  differenceInMonths,
  differenceInWeeks,
  differenceInYears,
  isToday,
  isYesterday,
  startOfDay,
} from 'date-fns';

export function distanceFromNow(
  date: Date,
  {
    today,
    translateFn = i => i,
  }: {
    today?: Date;
    translateFn?: (key: string) => string;
  } = {},
) {
  date = startOfDay(date);
  today = today ? startOfDay(today) : startOfDay(new Date());

  if (isToday(date)) {
    return translateFn('COMMON.TODAY');
  }

  if (isYesterday(date)) {
    return translateFn('COMMON.YESTERDAY');
  }

  const diffDays = differenceInDays(today, date);
  const diffWeeks = differenceInWeeks(today, date);

  if (diffWeeks === 0) {
    return `${diffDays} ${translateFn('COMMON.DAYS_AGO')}`;
  }

  const diffMonths = differenceInMonths(today, date);

  if (diffMonths === 0) {
    const weeksAgo = translateFn(
      diffWeeks > 1 ? 'COMMON.WEEKS_AGO' : 'COMMON.WEEK_AGO',
    );
    return `${diffWeeks} ${weeksAgo}`;
  }

  const diffYears = differenceInYears(today, date);

  if (diffYears === 0) {
    const monthsAgo = translateFn(
      diffMonths > 1 ? 'COMMON.MONTHS_AGO' : 'COMMON.MONTH_AGO',
    );
    return `${diffMonths} ${monthsAgo}`;
  }

  const yearsAgo = translateFn(
    diffYears > 1 ? 'COMMON.YEARS_AGO' : 'COMMON.YEAR_AGO',
  );
  return `${diffYears} ${yearsAgo}`;
}