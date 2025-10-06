import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beDay]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: DayDirective,
    },
  ],
})
export class DayDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'mon', label: trans['monday'] },
        { key: 'tue', label: trans['tuesday'] },
        { key: 'wed', label: trans['wednesday'] },
        { key: 'thu', label: trans['thursday'] },
        { key: 'fri', label: trans['friday'] },
        { key: 'sat', label: trans['saturday'] },
        { key: 'sun', label: trans['sunday'] },
      ];
    }),
  );

}
