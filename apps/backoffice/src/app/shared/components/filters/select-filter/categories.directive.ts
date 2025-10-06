import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCategories]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CategoriesDirective,
    },
  ],
})

export class CategoriesDirective implements ISelectDirective {
  private reloadTrigger$ = new BehaviorSubject<void>(undefined);

  constructor(
    private referenceService: ReferenceService,

  ) { }

  options$: Observable<
    { key: string; label: string }[]
  > = this.reloadTrigger$.pipe(
    switchMap(() => this.referenceService.getProductCategories(null)),
    map(res => {
      const rows = res.data.ProductCategories || [];
      return rows.map(i => ({ key: i.id, label: i.name }));
    }),
    startWith([]),
  );

  getByIds(ids: string[]) {
    return this.referenceService.getProductCategoriesByIds(ids).pipe(
      map(res => {
        const categories = res.data.ProductCategories || [];
        return categories.map(c => ({ key: c.id, label: c.name }));
      }),
    );
  }

  reload(): void {
    this.reloadTrigger$.next();
  }
}
