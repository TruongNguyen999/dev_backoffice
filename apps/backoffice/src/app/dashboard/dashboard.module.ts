import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import {
  NzBreadCrumbModule,
  NzCardModule, NzCheckboxModule,
  NzEmptyModule,
  NzGridModule,
  NzIconModule, NzSelectModule,
  NzSpinModule
} from 'ng-zorro-antd';
import { SharedModule } from '../shared/shared.module';
import { AppointmentsReportChartComponent } from './components/appointments-report-chart/appointments-report-chart.component';
import { BestPerformanceChartComponent } from './components/best-performance-chart/best-performance-chart.component';
import { PaymentMethodsChartComponent } from './components/payment-methods-chart/payment-methods-chart.component';
import { SalesReportChartComponent } from './components/sales-report-chart/sales-report-chart.component';
import { TopProductsChartComponent } from './components/top-products-chart/top-products-chart.component';
import { TopServicesChartComponent } from './components/top-services-chart/top-services-chart.component';
import { UpcomingAppointmentsChartComponent } from './components/upcoming-appointments-chart/upcoming-appointments-chart.component';
import { routes } from './constants/routes';
import { CompareRevenueComponent } from './containers/compare-revenue/compare-revenue.component';
import { WidgetsGridComponent } from './containers/widgets-grid/widgets-grid.component';
import { DashboardComponent } from './dashboard.component';
import { WidgetHostDirective } from './directives/widget-host.directive';
import { HighchartsChartModule } from 'highcharts-angular';
import { SalesReportBarChartComponent } from './components/sales-report-chart/sales-report-barchart.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzGridModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    HighchartsChartModule,
    NzBreadCrumbModule,
    NzIconModule,
    NzSpinModule,
    NzCardModule,
    NzEmptyModule,
    NzCheckboxModule,
    NzSelectModule
  ],
  declarations: [
    DashboardComponent,
    SalesReportChartComponent,
    PaymentMethodsChartComponent,
    AppointmentsReportChartComponent,
    UpcomingAppointmentsChartComponent,
    TopProductsChartComponent,
    TopServicesChartComponent,
    BestPerformanceChartComponent,
    WidgetsGridComponent,
    WidgetHostDirective,
    CompareRevenueComponent,
    SalesReportBarChartComponent
  ],
  entryComponents: [
    SalesReportChartComponent,
    PaymentMethodsChartComponent,
    AppointmentsReportChartComponent,
    UpcomingAppointmentsChartComponent,
    TopProductsChartComponent,
    TopServicesChartComponent,
    BestPerformanceChartComponent,
  ]
})
export class DashboardModule {}
