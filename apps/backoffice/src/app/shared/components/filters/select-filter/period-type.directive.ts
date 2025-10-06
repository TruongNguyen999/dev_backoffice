import { Directive } from '@angular/core';
import { INTERVAL_TYPES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[bePeriodType]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: PeriodTypeDirective
    }
  ]
})
export class PeriodTypeDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: INTERVAL_TYPES.DAY, label: trans[INTERVAL_TYPES.DAY] },
        { key: INTERVAL_TYPES.MONTH, label: trans[INTERVAL_TYPES.MONTH] },
        { key: INTERVAL_TYPES.QUARTER, label: trans[INTERVAL_TYPES.QUARTER] }
      ]
    })
  );
}
