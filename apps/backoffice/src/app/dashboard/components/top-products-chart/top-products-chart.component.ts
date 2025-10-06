import { Component, Injector, Input, OnInit } from '@angular/core';
import { ProductReport } from '@bo/dashboard/models/reports/product-report';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import { Options } from 'highcharts';
import { TopProductsContext } from '../../models/contexts/top-products-context';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-top-products-chart',
  templateUrl: './top-products-chart.component.html',
  styleUrls: ['./top-products-chart.component.scss'],
  providers: [I18nCurrencyPipe, I18nDecimalPipe],
})
export class TopProductsChartComponent
  extends DashboardWidget<TopProductsContext>
  implements OnInit {
  @Input() chartTitle = 'top_5_products';

  chartOptions: Options;

  chartData: Array<ProductReport | { __dump: true; value: 0 }>;
  byQuantity: boolean;

  constructor(injector: Injector) {
    super(injector);
  }

  ngOnInit() {
    this.context.data$.subscribe(products => {
      const {
        specific: { statistic_by, size },
      } = this.context.params;
      
      if (products) {
        const chartData =
          products.length >= size
            ? products.slice(0, size) // Lấy đúng số lượng phần tử nếu vượt quá
            : products.concat(Array.from({
                length: size - products.length,
              }).map(() => ({
                __dump: true,
                value: 0,
              })) as any);


        const byQuantity = statistic_by === 'quantity';
        this.chartData = chartData;
        this.byQuantity = byQuantity;

        this.chartOptions = this.buildChartOptions();
      }
    });
  }

  buildChartOptions(): Options {
    if (!this.chartData) {
      return;
    }

    const { formatDecimal, formatCurrency, translate } = this.helpers;

    const products = this.chartData;
    const byQuantity = this.byQuantity;

    const formatNumber = byQuantity ? formatDecimal : formatCurrency;
    const tooltipName = byQuantity ? 'quantity' : 'revenue';

    return {
      title: null,
      xAxis: {
        categories: products as any,
        labels: {
          formatter() {
            // const { imageUrl, __dump } = this.value as any;
            // const url = imageUrl || '/assets/img/no-product-image.png';

            // return !__dump ? `<img alt="" src="${url}"
            //     style="width: 32px; margin-top: -7px">
            //   ` : `[${this.pos + 1}]`;
            const { name, __dump } = this.value as any;
            return !__dump ? `${name}` : `[${this.pos + 1}]`;
          },
          useHTML: true,
        },
      },
      yAxis: {
        gridLineWidth: 0,
        minorGridLineWidth: 0,
        title: null,
        labels: {
          formatter() {
            return `${formatNumber(this.value)}`;
          },
          useHTML: true,
        },
      },
      series: [
        {
          type: 'bar',
          showInLegend: false,
          data: products.map(product => product.value),
          color: '#0070CE',
          dataLabels: {
            align: 'right',
            enabled: true,
            useHTML: true,
            color: '#fff',
            formatter() {
              return `${formatNumber(this.y)}`;
            },
          },
        },
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `<div>
              <span>${(this.point.category as any).name}</span><br>
              <span style="font-weight: bold">${translate(tooltipName)}:</span>
              <span>${formatNumber(this.y)}</span>
            </div>`;
        },
      },
    };
  }
}
