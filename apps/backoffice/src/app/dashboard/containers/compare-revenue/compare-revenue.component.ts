import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { IStatisticsReportRequest } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import { SaleService } from '@bo/core/services/data';
import { DateFns } from '@bo/core/services/date-fns.service';
import { HeaderService } from '@bo/core/services/header.service';
import { DashboardWidget } from '@bo/dashboard/components/dashboard-widget';
import { ReportName, ReportType } from '@bo/dashboard/constants/report-name';
import { ReportTypeToReqParams } from '@bo/dashboard/models/report-request';
import { getIntervalForRange } from '@bo/dashboard/utils';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import { TranslocoService } from '@ngneat/transloco';
import {
  differenceInHours,
  endOfToday,
  endOfYesterday,
  isAfter,
  isBefore,
  max,
  min,
  startOfToday,
  startOfYesterday,
} from 'date-fns';
import {
  addDays,
  addHours,
  endOfMonth,
  endOfQuarter,
  endOfYear,
  format,
  getQuarter,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  subMonths,
  subQuarters,
  subYears,
} from 'date-fns/fp';
import { Options } from 'highcharts';
import { flow as compose } from 'lodash';
import { fromPairs } from 'lodash-es';
import { combineLatest, forkJoin, Observable, of } from 'rxjs';
import { finalize, startWith, switchMap, tap } from 'rxjs/operators';

const lastMonth = subMonths(1);
const startOfLastMonth = compose(lastMonth, startOfMonth);
const endOfLastMonth = compose(lastMonth, endOfMonth);

const lastQuarter = subQuarters(1);
const startOfLastQuarter = compose(lastQuarter, startOfQuarter);
const endOfLastQuarter = compose(lastQuarter, endOfQuarter);

const lastYear = subYears(1);
const startOfLastYear = compose(lastYear, startOfYear);
const endOfLastYear = compose(lastYear, endOfYear);

const todayAt = (h: number) => addHours(h)(startOfToday());

const toTimeString = format('HH:mm');

const getTimeRevenueMap = (
  series: { revenue: number, time: number }[],
  formatString = 'HH:mm',
) => fromPairs(
  series.map(s => [format(formatString)(new Date(s.time)), s.revenue]),
);

interface FormValue {
  site: string | null,
  option: {
    type: string,
    label: string,
    value: any[][],
  }
}

@Component({
  selector: 'be-compare-revenue',
  templateUrl: './compare-revenue.component.html',
  styleUrls: ['./compare-revenue.component.scss'],
  providers: [
    I18nDecimalPipe,
    I18nCurrencyPipe,
  ],
})
export class CompareRevenueComponent extends DashboardWidget<any> implements OnInit, OnDestroy {

  today = startOfToday();

  options = [
    {
      type: 'hours',
      label: 'range_today_yesterday',
      value: [
        [this.today, endOfToday()],
        [startOfYesterday(), endOfYesterday()],
      ],
    },
    {
      type: 'days',
      label: 'range_month_last_month',
      value: [
        [startOfMonth(this.today), endOfMonth(this.today)],
        [startOfLastMonth(this.today), endOfLastMonth(this.today)],
      ],
    },
    {
      type: 'quarters',
      label: 'range_quarter_last_quarter',
      value: [
        [startOfQuarter(this.today), endOfQuarter(this.today)],
        [startOfLastQuarter(this.today), endOfLastQuarter(this.today)],
      ],
    },
    {
      type: 'years',
      label: 'range_year_last_year',
      value: [
        [startOfYear(this.today), endOfYear(this.today)],
        [startOfLastYear(this.today), endOfLastYear(this.today)],
      ],
    },
  ];

  formGroup: FormGroup;

  chartOptions: Options;

  isLoading = false;

  categories: string[];
  series1;
  series2;

  constructor(
    private saleService: SaleService,
    private appContext: AppContext,
    private fb: FormBuilder,
    injector: Injector,
    private transloco: TranslocoService,
    private dateFns: DateFns,
    private header: HeaderService
  ) {
    super(injector);
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  ngOnInit() {
    this.header.title = 'compare_revenue';
    this.formGroup = this.fb.group({
      site: null,
      option: this.options[0],
    });

    const data$ = this.valueOf<FormValue>(this.formGroup).pipe(
      tap(() => this.isLoading = true),
      switchMap(formValue => forkJoin([
        of(formValue),
        this.getData(formValue).pipe(finalize(() => this.isLoading = false)),
      ])),
    );

    const lang$ = this.transloco.langChanges$.pipe(
      switchMap(lang => this.transloco.selectTranslation(lang)),
    );

    combineLatest([data$, lang$]).subscribe(([
      [formValue, [{ data: data1 }, { data: data2 }]]
    ]: any) => {
      if (formValue.option.type === 'hours') {
        this.buildChartForHour(data1, data2);
      } else if (formValue.option.type === 'days') {
        this.buildChartForDay(data1, data2);
      } else if (formValue.option.type === 'quarters') {
        this.buildChartForQuarter(data1, data2);
      } else {
        this.buildChartForYear(data1, data2);
      }

      this.chartOptions = this.buildChartOptions();
    })
  }

  getData({ site, option }) {
    const [[startOfNow, endOfNow], [startOfPrev, endOfPrev]] = option.value;

    return this.appContext.user$.pipe(
      switchMap(info => {
        const nowParams = this.buildParams(startOfNow, endOfNow, info.is_include_gc);
        const prevParams = this.buildParams(startOfPrev, endOfPrev, info.is_include_gc);

        const body: IStatisticsReportRequest = {
          sites: (site || []).length ? [site] : null,
          report_types: [
            {
              name: ReportName.RevenueNow,
              type: ReportType.OverallSale,
              params: nowParams,
            },
            {
              name: ReportName.RevenuePrevious,
              type: ReportType.OverallSale,
              params: prevParams,
            },
          ],
        };

        return this.saleService.getReports(body);
      }),
    );
  }

  valueOf<T>(control: AbstractControl) {
    return control.valueChanges.pipe(
      startWith<any, any>(control.value),
    ) as Observable<T>;
  }

  buildParams(
    from: Date,
    to: Date,
    is_include_gc,
  ): ReportTypeToReqParams[ReportType.OverallSale] {
    return {
      interval: getIntervalForRange(from, to),
      is_include_gc,
      from: from.getTime(),
      to: to.getTime(),
    };
  }

  buildChartOptions(): Options {
    if (!this.categories || !this.series2 || !this.series2) {
      return;
    }

    const xAxisCategories = this.categories;
    const series1 = this.series1;
    const series2 = this.series2;

    const { formatCurrency, translate: t } = this.helpers;

    return {
      title: null,
      xAxis: {
        categories: xAxisCategories,
      },
      yAxis: {
        gridLineWidth: 1,
        minorGridLineWidth: 1,
        title: null,
        labels: {
          formatter() {
            return `${formatCurrency(this.value)}`;
          },
          useHTML: true,
        },
      },
      series: [
        {
          type: 'column',
          name: `${t('revenue')} - ${t('previous')}`,
          showInLegend: true,
          data: series1,
          color: '#5491ca',
        },
        {
          type: 'column',
          name: `${t('revenue')} - ${t('now')}`,
          showInLegend: true,
          data: series2,
          color: '#1677FF',
        },
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `
          <div>
            <div>${this.x}</div>
            <div>
              <span><strong>${this.series.name}</strong>: </span>
              <span>${formatCurrency(this.y)}</span>
            </div>
          </div>
          `;
        },
      },
    };
  }

  buildHourInterval(smallestTime: Date, largestTime: Date) {
    const startWorkingTime = todayAt(6);
    const endWorkingTime = todayAt(23);

    const minTime = isBefore(smallestTime, startWorkingTime) ? smallestTime : startWorkingTime;
    const maxTime = isAfter(largestTime, endWorkingTime) ? largestTime : endWorkingTime;
    const diffHours = differenceInHours(maxTime, minTime);

    const result: string[] = [];
    for (let step = 0; step <= diffHours; step++) {
      const time = addHours(step, minTime);
      const timeString = toTimeString(time);
      result.push(timeString);
    }

    return result;

  }

  private buildChartForHour(data1, data2) {
    const series1 = data1._items || [];
    const series2 = data2._items || [];

    const times = (series1.map(i => new Date(i.time))).concat(
      series2.map(i => addDays(1)(new Date(i.time))),
    );
    const smallestTime = min(times);
    const largestTime = max(times);

    const categories = this.buildHourInterval(smallestTime, largestTime);

    const map1 = getTimeRevenueMap(series1);
    const map2 = getTimeRevenueMap(series2);

    const series1Y = categories
      .map(timeString => map1[timeString] || 0);
    const series2Y = categories
      .map(timeString => map2[timeString] || 0);

    this.categories = categories;
    this.series1 = series2Y;
    this.series2 = series1Y;

    this.chartOptions = this.buildChartOptions();
  }

  private buildChartForDay(data1, data2) {
    const series1 = data1._items || [];
    const series2 = data2._items || [];

    const categories = Array
      .from({ length: 31 })
      .map((_, index) => prefix(index + 1));

    console.log('buildChartForDay', categories);

    const map1 = getTimeRevenueMap(series1, 'dd');
    const map2 = getTimeRevenueMap(series2, 'dd');

    const series1Y = categories
      .map(timeString => map1[timeString] || 0);
    const series2Y = categories
      .map(timeString => map2[timeString] || 0);

    this.categories = categories;
    this.series1 = series2Y;
    this.series2 = series1Y;

    this.chartOptions = this.buildChartOptions();
  };

  private buildChartForQuarter(data1, data2) {
    const series1 = data1._items || [];
    const series2 = data2._items || [];

    const toMonthStr = (date: Date) => this.dateFns.format(date, 'LLL');

    const quarterIndexes = [1, 2, 3, 4];
    const categories = [
      `${toMonthStr(new Date(2019, 0, 1))} - ${toMonthStr(new Date(2019, 2, 1))}`,
      `${toMonthStr(new Date(2019, 3, 1))} - ${toMonthStr(new Date(2019, 5, 1))}`,
      `${toMonthStr(new Date(2019, 6, 1))} - ${toMonthStr(new Date(2019, 8, 1))}`,
      `${toMonthStr(new Date(2019, 9, 1))} - ${toMonthStr(new Date(2019, 11, 1))}`,
    ];

    const map1 = series1.reduce((obj, current) => {
      const qIndex = getQuarter(new Date(current.time));
      obj[qIndex] += current.revenue;
      return obj;
    }, { 1: 0, 2: 0, 3: 0, 4: 0});

    const map2 = series2.reduce((obj, current) => {
      const qIndex = getQuarter(new Date(current.time));
      obj[qIndex] += current.revenue;
      return obj;
    }, { 1: 0, 2: 0, 3: 0, 4: 0});

    const series1Y = quarterIndexes.map(quarter => map1[quarter] || 0);
    const series2Y = quarterIndexes.map(quarter => map2[quarter] || 0);

    this.categories = categories;
    this.series1 = series2Y;
    this.series2 = series1Y;

    this.chartOptions = this.buildChartOptions();
  };

  private buildChartForYear(data1, data2) {
    const series1 = data1._items || [];
    const series2 = data2._items || [];

    const toMonthStr = (date: Date) => this.dateFns.format(date, 'LLL');

    const monthIndexes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const categories = monthIndexes.map(monthIndex => {
      return toMonthStr(new Date(2019, monthIndex, 1))
    });

    const map1 = fromPairs(
      series1.map(s => [toMonthStr(new Date(s.time)), s.revenue])
    );

    const map2 = fromPairs(
      series2.map(s => [toMonthStr(new Date(s.time)), s.revenue])
    );

    console.log('buildChartForYear', map1, map2);

    const series1Y = categories.map(monthString => map1[monthString] || 0);
    const series2Y = categories.map(monthString => map2[monthString] || 0);

    console.log('buildChartForYear', series1Y, series2Y);

    this.categories = categories;
    this.series1 = series2Y;
    this.series2 = series1Y;

    this.chartOptions = this.buildChartOptions();
  };

}

function prefix(num: number) {
  return num < 10 ? `0${num}` : `${num}`;
}
