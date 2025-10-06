import { Component, Input, OnInit, Type } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { AppointmentsReportChartComponent } from '@bo/dashboard/components/appointments-report-chart/appointments-report-chart.component';
import { BestPerformanceChartComponent } from '@bo/dashboard/components/best-performance-chart/best-performance-chart.component';
import { PaymentMethodsChartComponent } from '@bo/dashboard/components/payment-methods-chart/payment-methods-chart.component';
import { TopProductsChartComponent } from '@bo/dashboard/components/top-products-chart/top-products-chart.component';
import { TopServicesChartComponent } from '@bo/dashboard/components/top-services-chart/top-services-chart.component';
import { UpcomingAppointmentsChartComponent } from '@bo/dashboard/components/upcoming-appointments-chart/upcoming-appointments-chart.component';
import { ReportName } from '@bo/dashboard/constants/report-name';
import { WidgetRegistry } from '@bo/dashboard/services/widget-registry.service';
import { get } from 'lodash-es';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { SalesReportChartComponent } from '../../components/sales-report-chart/sales-report-chart.component';
import { AppointmentReportContext } from '../../models/contexts/appointment-report-context';
import { BestPerformanceContext } from '../../models/contexts/best-performance-context';
import { PaymentMethodsContext } from '../../models/contexts/payment-methods-context';
import { SalesReportContext } from '../../models/contexts/sale-report-context';
import { TopProductsContext } from '../../models/contexts/top-products-context';
import { TopServicesContext } from '../../models/contexts/top-services-context';
import { UpcomingAppointmentContext } from '../../models/contexts/upcoming-appointment-context';

@Component({
  selector: 'be-widgets-grid',
  templateUrl: './widgets-grid.component.html',
  styleUrls: ['./widgets-grid.component.scss']
})
export class WidgetsGridComponent implements OnInit {

  @Input() formGroup;

  widgets$: Observable<{
    name: ReportName,
    component: Type<any>,
    context: any,
  }[]>;

  isBookingAddonEnable = false;

  constructor(
    private registry: WidgetRegistry,
    private appContext: AppContext
  ) {
    this.widgets$ = of([
      {
        name: ReportName.OverallSale,
        component: SalesReportChartComponent,
        contextType: SalesReportContext,
      },
      {
        name: ReportName.PaymentMethods,
        component: PaymentMethodsChartComponent,
        contextType: PaymentMethodsContext,
      },
      {
        name: ReportName.Bookings,
        component: AppointmentsReportChartComponent,
        contextType: AppointmentReportContext,
      },
      {
        name: ReportName.UpcomingBookings,
        component: UpcomingAppointmentsChartComponent,
        contextType: UpcomingAppointmentContext,
      },
      {
        name: ReportName.TopProducts,
        component: TopProductsChartComponent,
        contextType: TopProductsContext,
      },
      {
        name: ReportName.TopServices,
        component: TopServicesChartComponent,
        contextType: TopServicesContext,
      },
      {
        name: ReportName.TopEmployees,
        component: BestPerformanceChartComponent,
        contextType: BestPerformanceContext,
      },
    ]).pipe(
      map(widgets =>
        widgets.map(({ contextType, ...rest }) => ({
          ...rest,
          context: new (contextType as any)()
        }))),
      tap(widgets => {
        const contexts = widgets.reduce((object, widget) => {
          object[widget.name] = widget.context;
          return object;
        }, {} as any);
        this.registry.register(contexts);
      })
    );
  }

  ngOnInit() {
    this.appContext.user$.subscribe(user => {
      this.isBookingAddonEnable = get(user, 'company_settings.addons.booking') === 1;
    });
  }

}
