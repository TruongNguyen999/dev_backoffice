import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { DateFns } from '@bo/core/services/date-fns.service';
import { BarChartData } from '@bo/shared/components/bar-chart/bar-chart.component';
import { addHours, differenceInHours, format, max, min } from 'date-fns';
import { fromPairs } from 'lodash-es';
import { SalesReportContext } from '../../models/contexts/sale-report-context';
import { getDateFormatForInterval } from '../../utils';

@Component({
  selector: 'be-sales-report-barchart',
  templateUrl: './sales-report-chart.component.html',
  styleUrls: ['./sales-report-chart.component.scss']
})
export class SalesReportBarChartComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() context: SalesReportContext;

  data: any;

  chartData: BarChartData[];

  name: 'revenue' | 'quantity' = 'revenue';

  yFormatter: 'decimal' | 'currency' = 'currency';
  tooltipFormatter: 'decimal' | 'currency' = 'currency';

  constructor(
    private appContext: AppContext,
    private dateFns: DateFns,
  ) { }

  ngOnInit() {
    this.context.data$.subscribe(data => {
      this.data = data;

      const { specific, common } = this.context.params;
      const byQuantity = specific.statistic_by === 'quantity';

      this.yFormatter = byQuantity ? 'decimal' : 'currency';
      this.name = byQuantity ? 'quantity' : 'revenue';

      if (specific.interval === 'hour') {
        this.tooltipFormatter = byQuantity ? 'decimal' : 'currency';
        this.chartData = this.makeChartDataForHourInterval(common, data, byQuantity);
      } else {
        const dateFormat = getDateFormatForInterval(specific.interval);
        this.chartData = data.items.map(item => ({
          xCategory: () => this.dateFns.format(item.time, dateFormat),
          xData: byQuantity? item.quantity : item.revenue,
        }))
      }
    });
  }

  private makeChartDataForHourInterval(common, data, byQuantity: boolean) {
    const startWorkingDate = addHours(new Date(common.from), 6);
    const endWorkingDate = addHours(new Date(common.from), 23);
    const itemTimes = data.items.map(d => d.time);
    const millisecondsToItemMap = fromPairs(
      data.items.map(d => [d.time.getTime(), d]),
    );

    const minTime = min(itemTimes.concat([startWorkingDate]));
    const maxTime = max(itemTimes.concat([endWorkingDate]));
    const diffHours = differenceInHours(maxTime, minTime);

    const result: BarChartData[] = [];
    for (let step = 0; step <= diffHours; step++) {
      const time = addHours(minTime, step);
      const timeString = format(time, 'HH:mm');

      const matchedData: any = millisecondsToItemMap[time.getTime()];
      result.push({
        xCategory: timeString,
        xData: !matchedData
          ? 0
          : (byQuantity ? matchedData.quantity: matchedData.revenue),
      });
    }

    return result;
  }

}
