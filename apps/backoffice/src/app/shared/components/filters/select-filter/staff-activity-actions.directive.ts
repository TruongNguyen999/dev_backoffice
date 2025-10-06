import { Directive } from '@angular/core';
import { ACTIVITY_ACTIONS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beStaffActivityActions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: StaffActivityActionsDirective
    }
  ]
})
export class StaffActivityActionsDirective implements ISelectDirective{

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: ACTIVITY_ACTIONS.ADJUSTED, label: trans[ACTIVITY_ACTIONS.ADJUSTED] },
        { key: ACTIVITY_ACTIONS.COMPLETE, label: trans[ACTIVITY_ACTIONS.COMPLETE] },
        { key: ACTIVITY_ACTIONS.CREATE, label: trans[ACTIVITY_ACTIONS.CREATE] },
        { key: ACTIVITY_ACTIONS.DELETE, label: trans[ACTIVITY_ACTIONS.DELETE] },
        { key: ACTIVITY_ACTIONS.DISCOUNT, label: trans[ACTIVITY_ACTIONS.DISCOUNT] },
        { key: ACTIVITY_ACTIONS.OPEN, label: trans[ACTIVITY_ACTIONS.OPEN] },
        { key: ACTIVITY_ACTIONS.PAY, label: trans[ACTIVITY_ACTIONS.PAY] },
        { key: ACTIVITY_ACTIONS.PRINT, label: trans[ACTIVITY_ACTIONS.PRINT] },
        { key: ACTIVITY_ACTIONS.UNDELETE, label: trans[ACTIVITY_ACTIONS.UNDELETE] },
        { key: ACTIVITY_ACTIONS.UPDATE, label: trans[ACTIVITY_ACTIONS.UPDATE] },
        { key: ACTIVITY_ACTIONS.VOID, label: trans[ACTIVITY_ACTIONS.VOID] },
      ]
    })
  );

}
