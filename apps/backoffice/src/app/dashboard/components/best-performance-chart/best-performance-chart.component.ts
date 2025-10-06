import { Component, Injector, OnInit } from '@angular/core';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import { Options } from 'highcharts';
import { BestPerformanceContext } from '../../models/contexts/best-performance-context';
import { EmployeeReport } from '../../models/reports/employee-report';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-best-performance-chart',
  templateUrl: './best-performance-chart.component.html',
  styleUrls: ['./best-performance-chart.component.scss'],
  providers: [
    I18nDecimalPipe,
    I18nCurrencyPipe
  ]
})
export class BestPerformanceChartComponent
  extends DashboardWidget<BestPerformanceContext>
  implements OnInit {

  chartData: Array<EmployeeReport | { __dump: true, revenue: 0 }>;
  chartOptions: Options;

  constructor(
    injector: Injector
  ) {
    super(injector);
  }

  ngOnInit() {
    this.context.data$.subscribe(employees => {
      const { specific: { size } } = this.context.params;
      if (employees) {
        const chartData = employees.length >= size ? employees
          : employees.concat(
            Array.from({ length: size - employees.length }).map(() => ({
              __dump: true,
              revenue: 0
            })) as any
          );

        this.chartData = chartData;

        this.chartOptions = this.buildChartOptions();
      }
    });
  }

  buildChartOptions(): Options {
    if (!this.chartData) {
      return;
    }

    const { formatCurrency, translate } = this.helpers;

    const employees = this.chartData;

    const formatNumber = formatCurrency;

    return {
      title: null,
      xAxis: {
        categories: employees as any,
        labels: {
          formatter() {
            // const { photoUrl: imageUrl, __dump } = this.value as any;
            // const url = imageUrl || '/assets/img/no-product-image.png';

            // return !__dump ? `<img alt="" src="${url}" 
            //     style="width: 32px; margin-top: -7px">
            //   ` : `[${this.pos + 1}]`;
            const { fullName, __dump } = this.value as any;
            return !__dump ? `${fullName}` : `[${this.pos + 1}]`;
          },
          useHTML: true
        }
      },
      yAxis: {
        gridLineWidth: 0,
        minorGridLineWidth: 0,
        title: null,
        labels: {
          formatter() {
            return `${formatNumber(this.value)}`;
          },
          useHTML: true
        }
      },
      series: [
        {
          type: 'bar',
          showInLegend: false,
          data: employees.map(employee => employee.revenue),
          color: '#0070CE',
          dataLabels: {
            align: 'right',
            enabled: true,
            useHTML: true,
            color: '#fff',
            formatter() {
              return `${formatNumber(this.y)}`;
            }
          }
        }
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `<div>
              <span>${(this.point.category as any).fullName}</span><br>
              <span style="font-weight: bold">${translate('revenue')}:</span>
              <span>${formatNumber(this.y)}</span>
            </div>`;
        }
      }
    };
  }

}
