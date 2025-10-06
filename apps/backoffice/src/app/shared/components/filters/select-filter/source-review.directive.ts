import { Directive } from '@angular/core';
import { ONLINE_ORDER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beSourceReview]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SourceReviewDirective
    }
  ]
})
export class SourceReviewDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'bepos', label: 'bePOS' },
        { key: 'google', label: 'Google' },
      ];
    })
  );
}
