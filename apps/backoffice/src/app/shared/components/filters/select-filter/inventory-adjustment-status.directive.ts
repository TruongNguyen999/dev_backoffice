import { Directive } from '@angular/core';
import { STOCK_ORDER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beInventoryAdjustmentStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: InventoryAdjustmentStatusDirective,
    },
  ],
})
export class InventoryAdjustmentStatusDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$
    .pipe(
      switchMap(lang => this.transloco.selectTranslation(lang)),
      map(trans => {
        return [
          { key: STOCK_ORDER_STATUS.DRAFT, label: trans[STOCK_ORDER_STATUS.DRAFT] },
          { key: STOCK_ORDER_STATUS.CLOSED, label: trans[STOCK_ORDER_STATUS.CLOSED] },
          { key: STOCK_ORDER_STATUS.CANCEL, label: trans[STOCK_ORDER_STATUS.CANCEL] },
        ];
      }),
    );
}
