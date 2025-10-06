import { Directive } from '@angular/core';
import { BusinessFieldOptions, ProductTypeConstants } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[businessFieldOptions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BusinessFieldDirective,
    },
  ],
})
export class BusinessFieldDirective {
  constructor(private transloco: TranslocoService) { }

  options$: Observable<
    { key: any; label: string }[]
  > = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      const rawList = BusinessFieldOptions.list();
      console.log('BusinessFieldOptions', rawList);
      return rawList.map(item => ({
        key: item.key,
        label: trans[item.label] || item.label,
      }));
    }),
  );
}
