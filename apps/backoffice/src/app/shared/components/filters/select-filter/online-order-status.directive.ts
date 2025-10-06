import { Directive } from '@angular/core';
import { INTERVAL_TYPES, ONLINE_ORDER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beOnlineOrderStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: OnlineOrderStatusDirective
    }
  ]
})
export class OnlineOrderStatusDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ONLINE_ORDER_STATUS.PENDING, label: trans['booking.status.' + ONLINE_ORDER_STATUS.PENDING] },
        { key: ONLINE_ORDER_STATUS.ACCEPTED, label: trans[ONLINE_ORDER_STATUS.ACCEPTED] },
        { key: ONLINE_ORDER_STATUS.CANCELLED, label: trans[ONLINE_ORDER_STATUS.CANCELLED] },
        { key: ONLINE_ORDER_STATUS.PROCESSED, label: trans[ONLINE_ORDER_STATUS.PROCESSED] },
        { key: ONLINE_ORDER_STATUS.PROCESSING, label: trans[ONLINE_ORDER_STATUS.PROCESSING] },
        { key: ONLINE_ORDER_STATUS.DELIVERED, label: trans[ONLINE_ORDER_STATUS.DELIVERED] },
        { key: ONLINE_ORDER_STATUS.DELIVERING, label: trans[ONLINE_ORDER_STATUS.DELIVERING] },
        { key: ONLINE_ORDER_STATUS.SUBMITTED, label: trans[ONLINE_ORDER_STATUS.SUBMITTED] },
        { key: ONLINE_ORDER_STATUS.FAILED_TO_DELIVERED, label: trans[ONLINE_ORDER_STATUS.FAILED_TO_DELIVERED] }
      ]
    })
  );
}
