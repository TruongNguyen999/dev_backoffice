import { Directive } from '@angular/core';
import { ACTIVITY_ENTITIES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beStaffActivityEntities]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: StaffActivityEntitiesDirective
    }
  ]
})
export class StaffActivityEntitiesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ACTIVITY_ENTITIES.APP, label: trans['app'] },
        { key: ACTIVITY_ENTITIES.BOOKING, label: trans['booking'] },
        { key: ACTIVITY_ENTITIES.CASH_DRAWER, label: trans['cashdrawer'] },
        { key: ACTIVITY_ENTITIES.CUSTOMER, label: trans['customer'] },
        { key: ACTIVITY_ENTITIES.GIFT_CARD, label: trans['giftcard'] },
        { key: ACTIVITY_ENTITIES.ORDER, label: trans['order'] },
        { key: ACTIVITY_ENTITIES.ORDER_ITEM, label: trans['order.item'] },
        { key: ACTIVITY_ENTITIES.TAKINGS, label: trans['takings'] },
      ]
    })
  )
}
