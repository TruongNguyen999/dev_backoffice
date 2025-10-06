import { Component, Injector, OnInit } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { DateFns } from '@bo/core/services/date-fns.service';
import { Options } from 'highcharts';
import { get } from 'lodash-es';
import { AppointmentReportContext } from '../../models/contexts/appointment-report-context';
import { BookingReport } from '../../models/reports/booking-report';
import { ReportTimeInterval } from '../../models/reports/time-interval';
import { getDateFormatForInterval } from '../../utils';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-appointments-report-chart',
  templateUrl: './appointments-report-chart.component.html',
  styleUrls: ['./appointments-report-chart.component.scss']
})
export class AppointmentsReportChartComponent
  extends DashboardWidget<AppointmentReportContext>
  implements OnInit {

  chartOptions: Options;

  chartData: Array<BookingReport>;
  interval: ReportTimeInterval;
  isBookingAddonEnable = false;

  constructor(
    injector: Injector,
    private dateFns: DateFns,
    private appContext: AppContext
  ) {
    super(injector);
  }

  ngOnInit() {
    this.context.data$.subscribe(data => {
      this.chartData = data;
      this.interval = this.context.params.specific.interval;
      this.chartOptions = this.buildChartOptions();
    });

    this.appContext.user$.subscribe(user => {
        this.isBookingAddonEnable = get(user, 'company_settings.addons.booking') === 1;
    });
  }

  buildChartOptions(): Options {
    if (!this.chartData) {
      return;
    }

    const { formatDecimal, translate } = this.helpers;

    const bookings = this.chartData;

    const formatNumber = formatDecimal;
    const dateFormat = getDateFormatForInterval(this.interval);

    return {
      title: null,
      xAxis: {
        categories: bookings.map(b => this.dateFns.format(b.time, dateFormat)),
        // labels: {
        //   useHTML: true,
        // },
      },
      yAxis: {
        title: null,
        labels: {
          formatter() {
            return `${formatNumber(this.value)}`;
          },
          useHTML: true,
        }
      },
      series: [
        {
          type: 'column',
          name: translate('quantity'),
          showInLegend: false,
          data: bookings.map(product => product.numberOfBookings),
          color: '#5491CA',
          dataLabels: {
            align: 'center',
            enabled: true,
            useHTML: true,
            color: '#5491CA',
            formatter() {
              return `${formatNumber(this.y)}`;
            }
          }
        },
      ],
      tooltip: {
        followPointer: true,
        followTouchMove: true,
        useHTML: true,
        formatter() {
          return `<div>
              <span>${this.point.category}</span><br>
              <span style="font-weight: bold">${translate('quantity')}:</span>
              <span>${formatNumber(this.y)}</span>
            </div>`;
        },
      }
    };
  }

}
