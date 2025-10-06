import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beOrderTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: OrderTypesDirective,
    },
  ],
})
export class OrderTypesDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'takeaway', label: trans['order.takeaway'] },
        { key: 'delivery', label: trans['order.delivery'] },
        { key: 'pickup', label: trans['order.pickup'] },
        { key: 'dinein', label: trans['order.dinein'] },
        { key: 'catering', label: trans['order.catering'] },
      ];
    }),
  );
}
