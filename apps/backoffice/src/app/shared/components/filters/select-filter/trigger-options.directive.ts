import { Directive } from '@angular/core';
import { TRIGGER_OPTIONS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beTriggerOptions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: TriggerOptionsDirective
    }
  ]
})
export class TriggerOptionsDirective implements ISelectDirective {

  constructor(private transloco: TranslocoService) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: TRIGGER_OPTIONS.SIGNED_UP, label: trans['marketing.' + TRIGGER_OPTIONS.SIGNED_UP] },
        { key: TRIGGER_OPTIONS.BIRTHDAY, label: trans['marketing.' + TRIGGER_OPTIONS.BIRTHDAY] },
        { key: TRIGGER_OPTIONS.NEW_APPOINTMENT, label: trans['marketing.' + TRIGGER_OPTIONS.NEW_APPOINTMENT] },
        { key: TRIGGER_OPTIONS.CONFIRM_APPOINTMENT, label: trans['marketing.' + TRIGGER_OPTIONS.CONFIRM_APPOINTMENT] },
        { key: TRIGGER_OPTIONS.SALE_COMPLETED, label: trans['marketing.' + TRIGGER_OPTIONS.SALE_COMPLETED] },
        // { key: TRIGGER_OPTIONS.REFERRED, label: trans['marketing.' + TRIGGER_OPTIONS.REFERRED] },
        // { key: TRIGGER_OPTIONS.REVIEWED, label: trans['marketing.' + TRIGGER_OPTIONS.REVIEWED] },
      ];
    })
  );
}
