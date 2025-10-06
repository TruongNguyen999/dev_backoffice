import { SaleReport } from '../reports/sale-report';
import { WidgetContext } from './widget-context';

export class SalesReportContext extends WidgetContext<SaleReport> {

  constructor() {
    super();
  }

  noDataPredicate(report: SaleReport): boolean {
    return !report
      || !(report.revenue && report.quantity && report.items)
  }

}
