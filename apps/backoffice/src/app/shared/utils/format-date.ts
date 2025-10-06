import { format } from 'date-fns';

/**
 * Format a date to YYYY-MM-DD format
 * @param date The date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  if (!date) return '';
  return format(new Date(date), 'yyyy-MM-dd');
}

export function get7DaysAgo() {
  return new Date(
    new Date().setDate(new Date(new Date().setHours(0, 0, 0, 0)).getDate() - 6),
  );
}
