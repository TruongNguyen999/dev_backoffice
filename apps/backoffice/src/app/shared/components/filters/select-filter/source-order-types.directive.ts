import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { SelectDirective } from './base-select';

@Directive({
  selector: '[beSourceOrderTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SourceOrderTypesDirective,
    },
  ],
})
export class SourceOrderTypesDirective {
  constructor(private transloco: TranslocoService) {}

  options$: Observable<
    { key: string; label: string }[]
  > = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'web', label: trans['web'] },
        { key: 'mobile', label: trans['mobile'] },
      ];
    }),
  );
}
