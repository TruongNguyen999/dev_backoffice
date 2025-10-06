import { Directive } from '@angular/core';
import { ProductService, ReferenceService } from '@bo/core/services/data';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beProducts]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: ProductsDirective,
    },
  ],
})
export class ProductsDirective implements ISuggestionDirective {
  constructor(private productService: ProductService) {
  }

  getOptions(body) {
    return this.productService.getProductList(body).pipe(
      map(res => {
          const products = res.data.Products || [];
          return {
            rows: products
          };
        })
    );
  }

  toOption(response) {
    return {
      value: response.id,
      label: [response.name, response.variant].filter(i => i).join(' - '),
    };
  }

  getByIds(ids: string[]) {
    return this.productService.getProductsByIds(ids).pipe(
      map(products => products.map(p => ({
        value: p.id,
        label: p.name,
      }))),
    );
  }
}
