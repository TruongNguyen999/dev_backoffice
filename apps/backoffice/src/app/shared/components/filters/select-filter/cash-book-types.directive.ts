import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCashBookTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CashBookTypesDirective
    }
  ]
})
export class CashBookTypesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'takings', label: trans['cashbook.takings'] },
        { key: 'payment', label: trans['cashbook.payment'] },
        { key: 'receipt', label: trans['cashbook.receipt'] },
      ]
    })
  );

}
