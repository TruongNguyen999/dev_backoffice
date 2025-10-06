import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { NewsService } from '@bo/core/services/data/news.service';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, startWith, withLatestFrom } from 'rxjs/operators';

@Directive({
  selector: '[beNewsCategories]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: NewsCategoriesDirective,
    },
  ],
})
export class NewsCategoriesDirective {
  constructor(
    private newsService: NewsService,
    private transloco: TranslocoService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.newsService.getNewsCategories().pipe(
    withLatestFrom(this.transloco.langChanges$),
    map(([data, lang]) => data.rows.map(i => ({ key: i.id, label: i[`title_${lang}`] }))),
    startWith([]),
  );

}
