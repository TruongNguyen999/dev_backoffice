import { Directive } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beGender]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: GenderDirective
    }
  ]
})
export class GenderDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'male', label: trans['gender.male'] },
        { key: 'female', label: trans['gender.female'] },
        { key: 'unknown', label: trans['gender.unspecific'] },
      ]
    })
  );
}
