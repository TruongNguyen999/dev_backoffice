import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beActiveStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ActiveStatusDirective,
    },
  ],
})
export class ActiveStatusDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: true, label: trans['active'] },
        { key: false, label: trans['inactive'] },
      ];
    })
  );

}
