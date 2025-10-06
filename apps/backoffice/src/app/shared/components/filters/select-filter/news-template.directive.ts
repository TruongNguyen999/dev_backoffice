import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beNewsTemplate]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: NewsTemplateDirective
    }
  ]
})
export class NewsTemplateDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'horizontal_list_small', label: trans['news.horizontal_list_small'] },
        { key: 'horizontal_list_big', label: trans['news.horizontal_list_big'] },
      ]
    })
  );
}
