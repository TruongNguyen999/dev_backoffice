import { Component, Injector, OnInit } from '@angular/core';
import { TopServicesContext } from '../../models/contexts/top-services-context';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-top-services-chart',
  templateUrl: './top-services-chart.component.html',
  styleUrls: ['./top-services-chart.component.scss']
})
export class TopServicesChartComponent
  extends DashboardWidget<TopServicesContext>
  implements OnInit {

  constructor(
    injector: Injector,
  ) {
    super(injector)
  }

  ngOnInit() {
  }

}
