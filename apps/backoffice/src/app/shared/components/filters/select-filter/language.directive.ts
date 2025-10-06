import { Directive } from '@angular/core';
import { STOCK_ORDER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beLanguage]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: LanguageDirective
    }
  ]
})
export class LanguageDirective {

  constructor() { }

  options$: Observable<{ key: string; label: string }[]> = of([
    { key: 'vi', label: 'Vietnamese' },
    { key:'en', label: 'English' },
  ])
}
