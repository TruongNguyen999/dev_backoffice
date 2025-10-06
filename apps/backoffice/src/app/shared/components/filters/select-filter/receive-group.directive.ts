import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beReceiveGroup]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ReceiveGroupDirective
    }
  ]
})
export class ReceiveGroupDirective implements ISelectDirective {
  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'suppliers', label: trans['supplier'] },
        { key: 'customers', label: trans['customers'] },
        { key: 'others', label: trans['others'] }
      ]
    })
  );
}
