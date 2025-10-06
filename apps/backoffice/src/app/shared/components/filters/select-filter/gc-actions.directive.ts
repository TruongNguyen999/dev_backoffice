import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: 'be-select-filter[beGcActions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: GcActionsDirective
    }
  ]
})
export class GcActionsDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'added', label: trans['added'] },
        { key: 'adjusted', label: trans['adjusted'] },
        { key: 'sold', label: trans['sold'] },
        { key: 'redeemed', label: trans['redeemed'] },
        { key: 'topup', label: trans['topup'] }
      ]
    })
  );

}
