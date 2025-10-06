import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: 'be-select-filter[beTrueBooleans]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: TrueBooleansDirective
    }
  ]
})
export class TrueBooleansDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: true, label: trans['all'] },
        { key: false, label: trans['no'] },
      ]
    })
  );
}
