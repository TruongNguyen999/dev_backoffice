import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import * as Highcharts from 'highcharts';
import { Chart, SeriesPieDataOptions } from 'highcharts';
import { debounce } from 'lodash-es';

export type PieChartData = Pick<SeriesPieDataOptions, 'y' | 'name' | 'color'>;

type DefaultTooltipDataFormatter = {
  [p in 'decimal' | 'currency']: (value: any) => string
}

@Component({
  selector: 'be-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  providers: [
    I18nCurrencyPipe,
    I18nDecimalPipe
  ]
})
export class PieChartComponent implements OnInit, OnChanges {

  @Input() name = '';

  @Input() data: PieChartData[];

  @Input() tooltipDataFormatter: keyof DefaultTooltipDataFormatter | ((value: any) => string);

  Highcharts = Highcharts;

  chartOptions: Highcharts.Options;

  defaultTooltipDataFormatter: DefaultTooltipDataFormatter;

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
    private currencyPipe: I18nCurrencyPipe
  ) {
    this.defaultTooltipDataFormatter = {
      decimal: this.decimalPipe.transform.bind(this.decimalPipe),
      currency: this.currencyPipe.transform.bind(this.currencyPipe)
    };
  }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.buildChartOptions();
  }

  onReceiveChartInstance(instance: Chart) {
    this.instance = instance;
  }

  buildChartOptions() {
    let formatter;
    if (typeof this.tooltipDataFormatter === 'function') {
      formatter = this.tooltipDataFormatter;
    } else {
      formatter = this.defaultTooltipDataFormatter[this.tooltipDataFormatter];
    }

    const transformNumber = this.decimalPipe.transform.bind(this.decimalPipe);

    this.chartOptions = {
      chart: {
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'pie'
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true
          },
          showInLegend: true
        }
      },
      title: null,
      tooltip: {
        formatter() {
          return `
          <div>
            <span>${this.series.name}</span>
            <br />
            <span>
              <strong>${formatter(this.point.y || 0)}</strong>
              <span>
                ${transformNumber(this.point.percentage.toFixed(2))}%
              </span>
            </span>
          </div>
        `;
        },
        followPointer: true,
        followTouchMove: true,
        useHTML: true
      },
      series: [
        {
          type: 'pie',
          name: this.name,
          data: this.data
        }
      ]
    };

    this.reflow();
  }

}
