import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beAdjustmentReasons]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: AdjustmentReasonsDirective,
    },
  ],
})
export class AdjustmentReasonsDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'newstock', label: trans['newstock'] },
        { key: 'internal_use', label: trans['internal_use'] },
        { key: 'damaged', label: trans['damaged'] },
        { key: 'expired', label: trans['expired'] },
        { key: 'adjustment', label: trans['adjustment'] },
        { key: 'other', label: trans['other'] },
      ];
    }),
  );
}
