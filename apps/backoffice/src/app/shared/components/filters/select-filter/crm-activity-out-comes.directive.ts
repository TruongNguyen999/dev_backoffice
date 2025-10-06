import { Directive } from '@angular/core';
import { ACTIVITY_OUT_COMES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCrmActivityOutComes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CrmActivityOutComesDirective
    }
  ]
})
export class CrmActivityOutComesDirective implements ISelectDirective {

  constructor( private transloco: TranslocoService ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ACTIVITY_OUT_COMES.NoAnswer, label: trans['crm.log_activity.out_comes.NoAnswer'] },
        { key: ACTIVITY_OUT_COMES.WrongNumber, label: trans['crm.log_activity.out_comes.WrongNumber'] },
        { key: ACTIVITY_OUT_COMES.Busy, label: trans['crm.log_activity.out_comes.Busy'] },
        { key: ACTIVITY_OUT_COMES.Declined, label: trans['crm.log_activity.out_comes.Declined'] },
        { key: ACTIVITY_OUT_COMES.Connected, label: trans['crm.log_activity.out_comes.Connected'] },
        { key: ACTIVITY_OUT_COMES.None, label: trans['crm.log_activity.out_comes.None'] },
      ]
    })
  );
}
