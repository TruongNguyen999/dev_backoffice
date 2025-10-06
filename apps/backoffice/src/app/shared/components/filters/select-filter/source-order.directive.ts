import { Directive } from '@angular/core';
import { ONLINE_ORDER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beSourceOrder]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SourceOrderDirective
    }
  ]
})
export class SourceOrderDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'online', label: trans['online'] },
        { key: 'inapp', label: trans['inapp'] },
      ]
    })
  );
}
