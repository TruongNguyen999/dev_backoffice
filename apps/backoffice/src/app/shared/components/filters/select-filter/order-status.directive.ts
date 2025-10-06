import { Directive } from '@angular/core';
import { ORDER_STATUS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beOrderStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: OrderStatusDirective
    }
  ]
})
export class OrderStatusDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ORDER_STATUS.PENDING, label: trans['booking.status.' + ORDER_STATUS.PENDING] },
        { key: ORDER_STATUS.COMPLETED, label: trans['booking.status.' + ORDER_STATUS.COMPLETED] },
        // { key: ORDER_STATUS.FINALIZED, label: trans[ORDER_STATUS.FINALIZED] },
        { key: ORDER_STATUS.ONACCOUNT, label: trans['sale.' + ORDER_STATUS.ONACCOUNT] },
        { key: ORDER_STATUS.ONHOLD, label: trans['sale.' +ORDER_STATUS.ONHOLD] }
      ]
    })
  );

}
