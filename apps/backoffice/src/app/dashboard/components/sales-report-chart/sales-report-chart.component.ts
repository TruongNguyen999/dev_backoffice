import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { DateFns } from '@bo/core/services/date-fns.service';
import { BarChartData } from '@bo/shared/components/bar-chart/bar-chart.component';
import { addHours, differenceInHours, format, max, min } from 'date-fns';
import { fromPairs } from 'lodash-es';
import { SalesReportContext } from '../../models/contexts/sale-report-context';

import * as Highcharts from 'highcharts';
import { TranslocoService } from '@ngneat/transloco';
import { LocaleService } from '@bo/shared/services/locale.service';

@Component({
  selector: 'be-sales-report-chart',
  templateUrl: './sales-report-chart.component.html',
  styleUrls: ['./sales-report-chart.component.scss']
})
export class SalesReportChartComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() context: SalesReportContext;

  Highcharts: typeof Highcharts = Highcharts;
  chartOptions: Highcharts.Options = {};
  chartReady = false;

  data: any;

  showDetailTable: boolean;

  total_order: number = 0;
  total_revenue: number = 0;
  total_average: number = 0;

  constructor(
    private appContext: AppContext,
    private dateFns: DateFns,
    private translocoService: TranslocoService,
    private localeService: LocaleService
  ) { }

  ngOnInit() {
    this.localeService.locale$.subscribe(locale => {
      Highcharts.setOptions({
        lang: {
          thousandsSep: locale === 'VN' ? '.' : ',',
          decimalPoint: locale === 'VN' ? ',' : '.'
        }
      });
    });

    this.translocoService.langChanges$.subscribe(() => {
      this.updateChartLabels();
    });


    const chkByQuantity = this.formGroup.get('byQuantity');
    if (chkByQuantity) {
      chkByQuantity.valueChanges.subscribe(value => {
        this.showDetailTable = value === true;
      });
    }

    this.chartReady = false;
    this.context.data$.subscribe(data => {
      this.data = data;
      // const original = this.data[0];
      // this.data = Array.from({ length: 10 }, (_, i) => ({
      //   ...structuredClone(original), // deep copy để tránh dùng chung reference
      //   employee: {
      //     ...original.employee,
      //     first_name: `John ${i + 1}`,
      //     id: `${original.employee.id}-${i}`
      //   }
      // }));

      const categories = this.data.map(e =>
        `${e.employee.first_name} ${e.employee.last_name}`
      );
      const revenueData = this.data.map(e => e.total_revenue);
      const quantityData = this.data.map(e => e.total_quantity);
      this.total_revenue = revenueData.reduce((sum, item) => {
        return sum + (item || 0);
      }, 0);
      this.total_order = quantityData.reduce((sum, item) => {
        return sum + (item || 0);
      }, 0);
      if (this.total_order > 0) {
        this.total_average = Math.round(this.total_revenue / this.total_order);
        //this.total_average = parseFloat((this.total_revenue / this.total_order).toFixed(2));
      }

      this.initChartOptions(categories, revenueData, quantityData);
      this.chartReady = true;
    });
  }

  private initChartOptions(categories: string[], revenueData: number[], quantityData: number[]): void {
    this.chartOptions = {
      chart: { type: 'column' },
      title: { text: this.translocoService.translate('sales-by-employee') },
      xAxis: {
        categories: categories,
        title: { text: this.translocoService.translate('employee') }
      },
      yAxis: [
        {
          title: { text: this.translocoService.translate('total_revenue') }
        },
        {
          title: { text: this.translocoService.translate('total_quantity') },
          opposite: true
        }
      ],
      tooltip: { shared: true },
      series: [
        {
          name: this.translocoService.translate('total_revenue'),
          type: 'column',
          data: revenueData,
          yAxis: 0,
          color: '#4A3AFF'
        },
        {
          name: this.translocoService.translate('total_quantity'),
          type: 'column',
          data: quantityData,
          yAxis: 1,
          color: '#1EADFF'
        }
      ]
    };
  }

  private updateChartLabels(): void {
    if (!this.chartOptions) return;

    // Lấy lại các phần hiện tại từ chartOptions (nếu có)
    var series = this.chartOptions.series as Highcharts.SeriesColumnOptions[] || [];
    var revenueSeries = series.length > 0 ? series[0] : {};
    var quantitySeries = series.length > 1 ? series[1] : {};

    var yAxis = this.chartOptions.yAxis as Highcharts.YAxisOptions[] || [];
    var yAxis0 = yAxis.length > 0 ? yAxis[0] : {};
    var yAxis1 = yAxis.length > 1 ? yAxis[1] : {};

    var xAxis = this.chartOptions.xAxis as Highcharts.XAxisOptions || {};
    var categories = xAxis.categories || [];

    this.chartOptions = {
      ...this.chartOptions,
      title: {
        text: this.translocoService.translate('sales-by-customer')
      },
      xAxis: {
        ...xAxis,
        categories: categories,
        title: {
          text: this.translocoService.translate('customer')
        }
      },
      yAxis: [
        {
          ...yAxis0,
          title: {
            text: this.translocoService.translate('total_revenue')
          }
        },
        {
          ...yAxis1,
          title: {
            text: this.translocoService.translate('total_quantity')
          },
          opposite: true
        }
      ],
      series: [
        {
          type: 'column',
          ...revenueSeries,
          name: this.translocoService.translate('total_revenue')
        },
        {
          type: 'column',
          ...quantitySeries,
          name: this.translocoService.translate('total_quantity')
        }
      ]
    };

    // Trigger re-render nếu cần
    this.chartReady = false;
    setTimeout(() => {
      this.chartReady = true;
    }, 0);
  }



  getEmployeeName(employee: any): string {
    const normalize = (value: string | null | undefined): string | null => {
      const trimmed = (value !== null && value !== undefined ? value : '').trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const nameParts: string[] = [
      normalize(employee.last_name),
      normalize(employee.mid_name),
      normalize(employee.first_name)
    ].filter((part): part is string => part !== null);

    return nameParts.join(' ');
  }
}
