import { Directive } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { BrandService } from '@bo/core/services/data/brand.service';
import { ProductService } from '@bo/core/services/data';

@Directive({
  selector: '[beProductAttributes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ProductAttributesDirective,
    },
  ],
})
export class ProductAttributesDirective implements ISelectDirective {
  private reloadTrigger$ = new BehaviorSubject<void>(undefined);

  // options$: Observable<
  //   { key: string; label: string }[]
  // > = this.productService.getBrands(null).pipe(
  //   map(res => {
  //     const rows = res.data.Brands || [];
  //     return rows.map(i => ({ key: i.id, label: i.name }));
  //   }),
  //   startWith([]),
  // );

  options$: Observable<
    { key: string; label: string }[]
  > = this.reloadTrigger$.pipe(
    switchMap(() => this.productService.getProductAttributes(null)),
    map(res => {
      const rows = res.data.ProductAttributes || [];
      return rows.map(i => {
        const values = (i.values || []).map(item => item.value).join(', ');
        return {
          key: i.id,
          label: `${i.name} (${values})`,
        };
      });
    }),
    startWith([]),
  );

  // ✅ Gọi hàm này để reload options
  reload(): void {
    this.reloadTrigger$.next();
  }

  constructor(private productService: ProductService) {}
}
