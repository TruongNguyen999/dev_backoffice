import { OnDestroy } from '@angular/core';
import { IStockOrderDetailsResponse } from '@bepos/models-v1';
import { Subject } from 'rxjs';

export abstract class BaseStockOrderDetailComponent implements OnDestroy {
  abstract order: IStockOrderDetailsResponse;
  isLoading: boolean;
  _canDoAtFromSite: boolean;
  _canDoAtToSite: boolean;

  readonly fetchOrder$ = new Subject<void>();

  stockOrderId: string;

  protected destroyed$ = new Subject();

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  fetchOrder() {
    this.fetchOrder$.next();
  }
}
