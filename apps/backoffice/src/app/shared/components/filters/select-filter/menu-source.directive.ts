import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beMenuSource]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: MenuSourceDirective,
    },
  ],
})
export class MenuSourceDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        // { key: 'grab', label: 'Grab' },
        // { key: 'now', label: 'Now' },
        { key: 'web', label: 'Web' },
      ];
    }),
  );

}
