import { Component, Injector, OnInit } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { DateFns } from '@bo/core/services/date-fns.service';
import { Options } from 'highcharts';
import { get } from 'lodash-es';
import { UpcomingAppointmentContext } from '../../models/contexts/upcoming-appointment-context';
import { BookingReport } from '../../models/reports/booking-report';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-upcoming-appointments-chart',
  templateUrl: './upcoming-appointments-chart.component.html',
  styleUrls: ['./upcoming-appointments-chart.component.scss']
})
export class UpcomingAppointmentsChartComponent
  extends DashboardWidget<UpcomingAppointmentContext>
  implements OnInit {

  chartOptions: Options;

  chartData: Array<BookingReport>;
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

    return {
      title: null,
      xAxis: {
        categories: bookings.map(b => this.dateFns.format(b.time, 'PP')),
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
