import { Component, Injector, OnInit } from '@angular/core';
import { ColorService } from '@bo/core/services/color.service';
import { PieChartData } from '@bo/shared/components/pie-chart/pie-chart.component';
import { PaymentMethodsContext } from '../../models/contexts/payment-methods-context';
import { DashboardWidget } from '../dashboard-widget';

@Component({
  selector: 'be-payment-methods-chart',
  templateUrl: './payment-methods-chart.component.html',
  styleUrls: ['./payment-methods-chart.component.scss']
})
export class PaymentMethodsChartComponent
  extends DashboardWidget<PaymentMethodsContext>
  implements OnInit {

  pieData: PieChartData[] = [];

  constructor(
    private colorService: ColorService,
    injector: Injector,
  ) {
    super(injector);
  }

  ngOnInit() {
    this.context.data$.subscribe(data => {
      this.pieData = data.map(d => ({
        y: d.amount,
        name: d.name,
        color: this.colorService.generateColor(d.name)
      }))
    })
  }

}
