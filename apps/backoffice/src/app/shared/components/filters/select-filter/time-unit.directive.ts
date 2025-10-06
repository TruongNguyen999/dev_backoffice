import { Directive } from '@angular/core';
import { TRIGGER_OPTIONS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beTimeUnit]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: TimeUnitDirective
    }
  ]
})
export class TimeUnitDirective {

  constructor(private transloco: TranslocoService) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'day', label: trans['days_title_case'] },
        { key: 'hour', label: trans['hours_title_case'] },
        { key: 'minute', label: trans['minutes_title_case'] },
      ];
    })
  );

}
