import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: 'be-select-filter[beSaleStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SaleStatusDirective
    }
  ]
})
export class SaleStatusDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'onaccount', label: trans['sale.onaccount'] },
        { key: 'layby', label: trans['sale.layby'] },
        { key: 'completed', label: trans['sale.completed'] },
        { key: 'finalized', label: trans['sale.finalized'] }
      ]
    })
  )
}
