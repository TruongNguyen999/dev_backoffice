import { Directive } from '@angular/core';
import { ISelectDirective, SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beCashMovementTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CashMovementTypesDirective,
    },
  ],
})
export class CashMovementTypesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'in', label: trans['cash_movement.type_in'] },
        { key: 'out', label: trans['cash_movement.type_out'] }
      ];
    }),
  );

}
