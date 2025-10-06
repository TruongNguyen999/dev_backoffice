import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppContext } from '@bo/core/services/app-context.service';
import { StockOrderService } from '@bo/core/services/data';
import { interval, timer } from 'rxjs';
import { finalize, switchMap, takeWhile } from 'rxjs/operators';
import { BaseStockOrderDetailComponent } from '../base-stock-order-detail.component';

@Component({
  selector: 'be-stock-order-outlet',
  templateUrl: './stock-order-outlet.component.html',
  styleUrls: ['./stock-order-outlet.component.scss'],
})
export class StockOrderOutletComponent implements OnInit {
  get stockOrderId(): string {
    return this.route.snapshot.paramMap.get('stockOrderId');
  }

  constructor(
    private appContext: AppContext,
    private route: ActivatedRoute,
    private stockOrderService: StockOrderService,
  ) {
  }

  ngOnInit() {
  }

  onActivateComponent(component: any) {
    if (!(component instanceof BaseStockOrderDetailComponent)) {
      return;
    }

    component.stockOrderId = this.stockOrderId;
    component.fetchOrder$.subscribe(() => {
      this.fetchAndSetStockOrderFor(component);
    });

    this.fetchAndSetStockOrderFor(component);
  }

  fetchAndSetStockOrderFor(component: BaseStockOrderDetailComponent) {
    component.isLoading = true;
    component._canDoAtFromSite = false;
    component._canDoAtToSite = false;

    timer(0,15 * 1000).pipe(
      switchMap(() => this.stockOrderService
        .getOrderDetails({ id: this.stockOrderId })),
      takeWhile((order) => !order.sync_completed, true),
      finalize(() => {
        component.isLoading = false;
      }),
    ).subscribe(order => {
      component.order = order;
      component._canDoAtFromSite = this.appContext.validateWorkingSite(order.from_site_id);
      component._canDoAtToSite = this.appContext.validateWorkingSite(order.to_site_id);
    });
  }

}
