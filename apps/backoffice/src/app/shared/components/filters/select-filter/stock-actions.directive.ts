import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beStockActions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: StockActionsDirective
    }
  ]
})
export class StockActionsDirective implements ISelectDirective {

  options$: Observable<{key: string; label: string}[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        {key: 'initstock', label: trans['initstock_action']},
        {key: 'sold', label: trans['sold_action']},
        {key: 'newstock', label: trans['newstock_action']},
        {key: 'return', label: trans['return_action']},
        {key: 'adjustment', label: trans['adjustment_action']},
        {key: 'transfer', label: trans['transfer_action']},
        {key: 'internal_use', label: trans['internal_use_action']},
        {key: 'damaged', label: trans['damaged_action']},
        {key: 'voided', label: trans['voided_action']},
        {key: 'expired', label: trans['expired_action']},
        {key: 'allocated', label: trans['allocated_action']},
        {key: 'counted', label: trans['counted_action']},
        {key: 'other', label: trans['other_action']}
      ]
    })
  );

  constructor(
    private transloco: TranslocoService
  ) { }

}
