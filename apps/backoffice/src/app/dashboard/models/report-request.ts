import { UserInfo } from '@bepos/models-v1';
import { addWeeks, endOfToday, startOfToday } from 'date-fns';
import { getTypeByName, ReportName, ReportNameToTypeMap, ReportType } from '../constants/report-name';
import { DashboardFormState, ReportsFormState } from './dashboard.models';
import { ReportTimeInterval } from './reports/time-interval';

export interface ReportTypeToReqParams {
  [ReportType.OverallSale]: {
    interval: ReportTimeInterval,
    is_include_gc: boolean,
    from?: number,
    to?: number,
  },
  [ReportType.PaymentMethods]: {},
  [ReportType.Bookings]: {
    interval: string,
    from?: number,
    to?: number,
  },
  [ReportType.TopProducts]: {
    is_include_gc: boolean,
    item_type: 'product' | 'service',
    size: 5,
    statistic_by: 'quantity' | 'product'
  },
  [ReportType.TopEmployees]: {
    is_include_gc: boolean,
    size: number,
  }
}

export type ReportReqParams<T extends ReportName> = ReportTypeToReqParams[ReportNameToTypeMap[T]];

export interface ReportRequest<N extends ReportName, T extends ReportType> {
  name: N,
  type: T,
  params: ReportTypeToReqParams[T],
}

export type ReportReqByName<N extends ReportName> = ReportRequest<N, ReportNameToTypeMap[N]>;

export type ReportRequestParams<N extends ReportName> =
  ReportReqByName<N>['params'];

export const REPORT_PARAMS_CREATION_FNS: {
  [name in ReportName]?: (
    context: {
      state: DashboardFormState,
      userInfo: UserInfo,
      fromDate: Date,
      toDate: Date,
      timeInterval: ReportTimeInterval,
      reportState: ReportsFormState[name]
    }
  ) => ReportRequestParams<name>
} = {
  [ReportName.OverallSale]: (context) => {
    return {
      interval: context.timeInterval,
      is_include_gc: context.userInfo.is_include_gc,
      ...context.reportState.byQuantity ? {
        statistic_by: 'quantity'
      } : {},
    }
  },
  [ReportName.PaymentMethods]: () => {
    return {}
  },
  [ReportName.Bookings]: (context) => {
    return {
      interval: context.timeInterval
    }
  },
  [ReportName.UpcomingBookings]: (context) => {
    const todayDate = startOfToday();
    const next2WeeksDate = addWeeks(endOfToday(), 2);

    return {
      interval: 'day',
      from: todayDate.getTime(),
      to: next2WeeksDate.getTime(),
    }
  },
  [ReportName.TopProducts]: (context) => {
    const { userInfo, reportState } = context;

    return {
      is_include_gc: userInfo.is_include_gc,
      item_type: 'product',
      size: 5,
      statistic_by: reportState.byQuantity ? 'quantity' : 'product'
    }
  },
  [ReportName.TopServices]: (context) => {
    const { userInfo, reportState } = context;

    return {
      is_include_gc: userInfo.is_include_gc,
      item_type: 'service',
      size: 5,
      statistic_by: reportState.byQuantity ? 'quantity' : 'product'
    }
  },
  [ReportName.TopEmployees]: (context) => {
    return {
      is_include_gc: context.userInfo.is_include_gc,
      size: 5,
    }
  },
};

export function createReportTypeFactoryFn<T extends ReportName>(name: T) {
  return (params: ReportReqParams<T>) => {
    return {
      name: name,
      type: getTypeByName(name),
      params
    }
  }
}
