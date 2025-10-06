import { Directive } from '@angular/core';
import { ACTIVITY_DURATIONS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCrmActivityDurations]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CrmActivityDurationsDirective
    }
  ]
})
export class CrmActivityDurationsDirective implements ISelectDirective {
  constructor(private transloco: TranslocoService) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ACTIVITY_DURATIONS.LessThan15mins, label: trans['crm.log_activity.duration.LessThan15mins'] },
        { key: ACTIVITY_DURATIONS.LessThan30mins, label: trans['crm.log_activity.duration.LessThan30mins'] },
        { key: ACTIVITY_DURATIONS.LessThan01hour, label: trans['crm.log_activity.duration.LessThan01hour'] },
        { key: ACTIVITY_DURATIONS.LessThan02hours, label: trans['crm.log_activity.duration.LessThan02hours'] },
        { key: ACTIVITY_DURATIONS.MoreThan02hours, label: trans['crm.log_activity.duration.MoreThan02hours'] },
      ]
    })
  );
}
