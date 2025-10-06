import { Directive } from '@angular/core';
import { ProductService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCategoriesWithMixed]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CategoriesWithMixedDirective,
    },
  ],
})
export class CategoriesWithMixedDirective implements ISelectDirective {
  constructor(
    private productService: ProductService,
    private transloco: TranslocoService,
  ) {}

  options$: Observable<
    { key: string; label: string }[]
  > = this.transloco.langChanges$.pipe(
    switchMap(lang => {
      return forkJoin([
        this.transloco.selectTranslation(lang).pipe(take(1)),
        this.productService.getProductCategories(null).pipe(
          map(res => {
            const categories = res.data.ProductCategories || [];
            return categories.map(c => ({
              key: c.id,
              label: c.name,
            }));
          }),
        ),
      ]);
    }),
    map(([trans, categories]) => {
      return [{ key: 'mixed', label: trans['mixed_categories'] }, ...categories];
    }),
  );
}
