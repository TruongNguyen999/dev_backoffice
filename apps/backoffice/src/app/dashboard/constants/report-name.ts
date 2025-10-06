export enum ReportName {
  OverallSale = 'overall_sale',
  PaymentMethods = 'payment_methods',
  Bookings = 'bookings',
  UpcomingBookings = 'upcoming_bookings',
  TopProducts = 'top_products',
  TopServices = 'top_services',
  TopEmployees = 'top_employees',
  RevenuePrevious = 'revenue_previous',
  RevenueNow = 'revenue_now',
}

export enum ReportType {
  OverallSale = 'overall_sale',
  PaymentMethods = 'payment_methods',
  Bookings = 'bookings',
  TopProducts = 'top_products',
  TopEmployees = 'top_employees'
}

export interface ReportNameToTypeMap {
  [ReportName.OverallSale]: ReportType.OverallSale,
  [ReportName.PaymentMethods]: ReportType.PaymentMethods,
  [ReportName.Bookings]: ReportType.Bookings,
  [ReportName.UpcomingBookings]: ReportType.Bookings,
  [ReportName.TopProducts]: ReportType.TopProducts,
  [ReportName.TopServices]: ReportType.TopProducts,
  [ReportName.TopEmployees]: ReportType.TopEmployees,
  [ReportName.RevenueNow]: ReportType.OverallSale,
  [ReportName.RevenuePrevious]: ReportType.OverallSale,
}

const reportNameToTypeMap: Partial<ReportNameToTypeMap> = {
  [ReportName.OverallSale]: ReportType.OverallSale,
  [ReportName.PaymentMethods]: ReportType.PaymentMethods,
  [ReportName.Bookings]: ReportType.Bookings,
  [ReportName.UpcomingBookings]: ReportType.Bookings,
  [ReportName.TopProducts]: ReportType.TopProducts,
  [ReportName.TopServices]: ReportType.TopProducts,
  [ReportName.TopEmployees]: ReportType.TopEmployees,
  [ReportName.RevenueNow]: ReportType.OverallSale,
  [ReportName.RevenuePrevious]: ReportType.OverallSale,
};

export function getTypeByName(type: ReportName) {
  return reportNameToTypeMap[type];
}

export const REPORT_NAMES: ReportName[] = Object
  .values(ReportName)
  .filter(name => ![
      ReportName.RevenuePrevious,
      ReportName.RevenueNow,
    ].includes(name),
  );
