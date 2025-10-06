import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import * as Highcharts from 'highcharts';
import { Chart } from 'highcharts';
import { debounce, identity } from 'lodash-es';

type DefaultTooltipDataFormatter = {
  [p in 'decimal' | 'currency']: (value: any) => string
}

export interface BarChartData<XC = any, XD = any> {
  xCategory: XC | (() => XC),
  xData: XD | (() => XD),
}

@Component({
  selector: 'be-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  providers: [
    I18nCurrencyPipe,
    I18nDecimalPipe
  ]
})
export class BarChartComponent implements OnInit, OnChanges {

  @Input() data: BarChartData[];
  @Input() direction = 'vertical';
  @Input() name: string;
  @Input() color = '#1677FF';

  @Input() xAxisWidth: number;
  @Input() yAxisWidth: number;

  @Input() showLabel = false;

  @Input() xFormatter: keyof DefaultTooltipDataFormatter | ((value: any) => string);
  @Input() yFormatter: keyof DefaultTooltipDataFormatter | ((value: any) => string);
  @Input() tooltipDataFormatter: keyof DefaultTooltipDataFormatter | ((value: any) => string);

  Highcharts = Highcharts;
  chartOptions: Highcharts.Options;

  defaultFormatters: DefaultTooltipDataFormatter;

  reflow = debounce(() => {
    setTimeout(() => {
      if (this.instance) {
        this.instance.reflow();
      }
    }, 0)
  }, 100);

  private instance: Chart;

  constructor(
    private decimalPipe: I18nDecimalPipe,
    private currencyPipe: I18nCurrencyPipe,
  ) {
    this.defaultFormatters = {
      decimal: this.decimalPipe.transform.bind(this.decimalPipe),
      currency: this.currencyPipe.transform.bind(this.currencyPipe)
    };
  }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.buildChartOptions();
  }

  buildChartOptions() {
    const {
      xFormatter,
      yFormatter,
      tooltipFormatter,
    } = this.getFormatter();

    const color = this.direction === 'vertical' ? this.color : '#fff';

    this.chartOptions = {
      xAxis: {
        categories: this.data.map(i => {
          if (typeof i.xCategory === 'function') {
            return i.xCategory();
          }

          return i.xCategory || ''
        }),
        labels: {
          formatter() {
            return `${xFormatter(this.value)}`;
          },
          style: {
            width: !this.xAxisWidth ? null : this.xAxisWidth,
            'min-width': !this.xAxisWidth ? null : this.xAxisWidth,
          },
          useHTML: true
        }
      },
      yAxis: {
        gridLineWidth: this.direction === 'vertical' ? 1 : 0,
        minorGridLineWidth: this.direction === 'vertical' ? 1 : 0,
        title: null,
        labels: {
          formatter() {
            return `${yFormatter(this.value)}`;
          },
          style: {
            width: !this.yAxisWidth ? null : this.yAxisWidth,
            'min-width': !this.yAxisWidth ? null : this.yAxisWidth
          },
          useHTML: true
        }
      },
      title: null,
      series: [
        {
          type: this.direction === 'vertical' ? 'column' : 'bar',
          name: this.name,
          showInLegend: false,
          data: this.data.map(i => {
            if (typeof i.xData === 'function') {
              return i.xData();
            }

            return i.xData || 0
          }),
          color: '#1677FF',
          dataLabels: [
            {
              align: this.direction === 'vertical' ? 'center' : 'right',
              enabled: this.showLabel,
              useHTML: true,
              formatter() {
                return `<span style="color: ${color}">
                  ${yFormatter(this.y)}&nbsp;
                </span>`
              }
            }
          ]
        }
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `<div>
            <span>${this.point.category}</span>
            <br />
            <span> 
              <strong>${this.series.name}:</strong> 
              <span>
                ${tooltipFormatter(this.point.y)}
              </span>
            </span>
          </div>`
        },
      }
    };

    this.reflow();
  }

  onReceiveChartInstance(chart: Chart) {
    this.instance = chart;
  }

  private getFormatter() {
    const tooltipFormatter = typeof this.tooltipDataFormatter === 'function'
      ? this.tooltipDataFormatter
      : this.defaultFormatters[this.tooltipDataFormatter] || identity;

    const xFormatter = typeof this.xFormatter === 'function'
      ? this.xFormatter
      : this.defaultFormatters[this.xFormatter] || identity;

    const yFormatter = typeof this.yFormatter === 'function'
      ? this.yFormatter
      : this.defaultFormatters[this.yFormatter] || identity;

    return { tooltipFormatter, xFormatter, yFormatter };
  }
}
