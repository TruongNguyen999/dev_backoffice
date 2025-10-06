import { Injectable } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { endOfDay, format, startOfDay } from 'date-fns';
import { fromPairs, pickBy } from 'lodash-es';
import { forkJoin, of } from 'rxjs';
import { first, map, switchMap, tap } from 'rxjs/operators';

import { REPORT_NAMES, ReportName } from '../constants/report-name';
import { DashboardFormState } from '../models/dashboard.models';
import { createReportTypeFactoryFn, REPORT_PARAMS_CREATION_FNS } from '../models/report-request';
import { getIntervalForRange } from '../utils';
import { WidgetRegistry } from './widget-registry.service';

@Injectable()
export class DashboardService {

  constructor(
    private appContext: AppContext,
    private saleService: SaleService,
    private registry: WidgetRegistry,
  ) {
  }

  getReports(state: DashboardFormState, changeReports: ReportName[] = []) {
    const { site, dateRange } = state.filters;
    let [fromDate, toDate] = dateRange || [null, null];
    fromDate = startOfDay(fromDate);
    toDate = endOfDay(toDate);
    const from_date_str = fromDate ? format(fromDate, 'yyyy-MM-dd') : null;
    const to_date_str = toDate ? format(toDate, 'yyyy-MM-dd') : null;

    const timeInterval = getIntervalForRange(fromDate, toDate);

    return forkJoin([
      this.registry.contexts$.pipe(first()),
      this.appContext.user$
    ]).pipe(
      tap(([contexts]) => {
        let _contexts = changeReports.map(change => contexts[change]);
        _contexts = _contexts.length ? _contexts : Object.values(contexts);
        _contexts.forEach(c => c.setLoading(true))
      }),
      map(([contexts, userInfo]) => {

        const names = changeReports.length ? changeReports : REPORT_NAMES;

        const reportsTypes = names.map(reportName => {
          const baseFn = createReportTypeFactoryFn(reportName);

          const createParamsFn = REPORT_PARAMS_CREATION_FNS[reportName];

          return baseFn(createParamsFn({
            state, userInfo, fromDate, toDate,
            timeInterval, reportState: state[reportName]
          }));
        });

        return [
          contexts,
          {
            company_id: userInfo.company_id,
            ...fromDate ? { from_date: from_date_str } : {},
            ...toDate ? { to_date: to_date_str } : {},
            sites: site ? site : null,
          },
          reportsTypes
        ]
      }),
      switchMap(([contexts, params, reportsTypes]) => {
        return forkJoin([
          of(contexts),
          of(params),
          of(reportsTypes),
          this.saleService.getOrdersStatistics(params),
          this.saleService.getTopProducts('product', params, 5),
          this.saleService.getTopProducts('service', params, 5),
          this.saleService.getTopEmployees(params, 5)
        ]);
      }),
      map((
        [contexts, request, reportsTypes, sale_report, report_topproducts, report_topservices, report_topemployees]: 
        [any, any, any, any, any, any, any]) => {
        const result = {};
        let report_name = "";

        if (sale_report.data) {
          const responseData = sale_report.data;

          // Tách riêng các phần
          const groupedStats = responseData.groupedStats;
          const paymentStats = responseData.payment_stats;

          if (groupedStats) {
            result[ReportName.OverallSale] = groupedStats;
          }
          if (paymentStats) {
            result[ReportName.PaymentMethods] = paymentStats.map(method => ({
              amount: +method.total_amount,
              method_id: method.method_name, //_method_id,
              name: method.method_name,
              percent: +method._percent,
            }))
          }
        }

        if (report_topproducts.data && report_topproducts.data.top_products) {
          result[ReportName.TopProducts] = report_topproducts.data.top_products.map(product => ({
              imageUrl: product._image_url,
              name: product.product_name,
              value: +product.total_revenue,
            }))
        }

        if (report_topservices.data && report_topservices.data.top_products) {
          result[ReportName.TopServices] = report_topservices.data.top_products.map(product => ({
              imageUrl: product._image_url,
              name: product.product_name,
              value: +product.total_revenue,
            }))
        }

        if (report_topemployees.data && report_topemployees.data.top_employees) {
          result[ReportName.TopEmployees] = report_topemployees.data.top_employees.map(item => ({
              photoUrl: item.employee._image_url,
              fullName:  this.getEmployeeFullName(item.employee),
              revenue: +item.total_revenue,
              // total_revenue: +item.total_revenue,
              // total_orders: +item.total_orders,
            }))
        }
        // } else if ([ReportName.Bookings, ReportName.UpcomingBookings].includes(report.name)) {
        //   result[report.name] = reportData.map(appointment => ({
        //     numberOfBookings: +appointment._number_of_bookings,
        //     time: new Date(+appointment._time),
        //   }))
        // }

        return [contexts, request, reportsTypes, result]
      }),
      tap(([contexts, request, reportsTypes, reports]) => {
        let _contexts = pickBy(contexts, (_, key: ReportName) => changeReports.includes(key));
        _contexts = Object.keys(_contexts).length ? _contexts : contexts;

        const nameToParamsMap = fromPairs(
          reportsTypes.map((r: any) => [r.name, r.params])
        );

        Object.entries(_contexts).forEach(([reportName, context]) => {
          context.setLoading(false);
          context.setRequestParams({
            common: request,
            specific: nameToParamsMap[reportName]
          });
          context.setData(reports[reportName]);
        })
      }),
    );
  }
  
  getEmployeeFullName(staff: any): string {
    const normalize = (value: string | null | undefined): string | null => {
      const trimmed = (value !== null && value !== undefined ? value : '').trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const nameParts: string[] = [
      normalize(staff.last_name),
      normalize(staff.mid_name),
      normalize(staff.first_name)
    ].filter((part): part is string => part !== null);

    return nameParts.join(' ');
  }
}
