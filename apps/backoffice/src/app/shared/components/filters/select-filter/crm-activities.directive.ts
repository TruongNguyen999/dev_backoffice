import { Directive } from '@angular/core';
import { ACTIVITY_TYPES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCrmActivities]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CrmActivitiesDirective
    }
  ]
})
export class CrmActivitiesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ACTIVITY_TYPES.EMAIL, label: trans['crm.log_activity.activity.Email'] },
        { key: ACTIVITY_TYPES.MEETING, label: trans['crm.log_activity.activity.Meeting'] },
        { key: ACTIVITY_TYPES.CALL, label: trans['crm.log_activity.activity.Call'] },
        { key: ACTIVITY_TYPES.SOCIAL, label: trans['crm.log_activity.activity.Social'] },
        { key: ACTIVITY_TYPES.TODO, label: trans['crm.log_activity.activity.Todo'] },
      ]
    })
  );

}
