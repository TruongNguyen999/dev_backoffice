import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { COMMISSION_CALCULATED_BY } from '@bepos/models-v1';

@Directive({
  selector: '[beCalculatedCommissionUnits]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CalculatedCommissionUnitsDirective
    }
  ]
})
export class CalculatedCommissionUnitsDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: COMMISSION_CALCULATED_BY.AMOUNT, label: trans['staff.commission_amount'] },
        { key: COMMISSION_CALCULATED_BY.PERCENT, label: trans['staff.commission_percent'] },
      ];
    })
  );

}
