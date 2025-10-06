import { Directive } from '@angular/core';
import { REVENUE_CALCULATED_ON } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beCalculatedRevenueBy]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CalculatedRevenueByDirective,
    },
  ],
})
export class CalculatedRevenueByDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: REVENUE_CALCULATED_ON.INDIVIDUAL, label: trans['staff.individual'] },
        { key: REVENUE_CALCULATED_ON.SINGLE_LOCATION, label: trans['staff.single_location'] },
        { key: REVENUE_CALCULATED_ON.ALL_LOCATION, label: trans['staff.all_location'] },
      ];
    }),
  );
}
