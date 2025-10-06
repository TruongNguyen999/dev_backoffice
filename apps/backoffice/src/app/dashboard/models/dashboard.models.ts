import { ReportName } from '@bo/dashboard/constants/report-name';

export interface DashboardFormState {
  filters: {
    site: string,
    dateRange: [Date, Date],
  },
  [ReportName.OverallSale]: {
    byQuantity: boolean
  },
  [ReportName.TopProducts]: {
    byQuantity: boolean
  },
  [ReportName.TopServices]: {
    byQuantity: boolean
  },

  // This is for later
  [ReportName.PaymentMethods]?: any;
  [ReportName.Bookings]?: any;
  [ReportName.UpcomingBookings]?: any;
  [ReportName.TopEmployees]?: any;
  [ReportName.RevenueNow]?: any;
  [ReportName.RevenuePrevious]?: any;
}

export type FiltersFormState = DashboardFormState['filters'];
export type ReportsFormState = Omit<DashboardFormState, 'filters'>;
