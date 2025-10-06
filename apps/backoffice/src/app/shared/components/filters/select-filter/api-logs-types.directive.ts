import { Directive } from '@angular/core';
import { ISelectDirective, SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beApiLogsTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ApiLogsTypesDirective,
    },
  ],
})
export class ApiLogsTypesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'DEBUG', label: 'Debug' },
        { key: 'INFO', label: 'Info' },
        { key: 'WARNING', label: 'Warning' },
        { key: 'ERROR', label: 'Error' },
      ];
    }),
  );

}
