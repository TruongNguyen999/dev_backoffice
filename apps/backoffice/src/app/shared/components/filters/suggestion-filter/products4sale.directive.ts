import { Directive } from '@angular/core';
import { ProductService } from '@bo/core/services/data';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beProducts4Sale]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: Products4SaleDirective,
    },
  ],
})
export class Products4SaleDirective implements ISuggestionDirective {
  constructor(private productService: ProductService) {
  }

  getOptions(body) {
    return this.productService.getProduct4SaleList(body).pipe(
      map(res => {
          const products = res.data.Products || [];
          return {
            rows: products.map(item => ({
              id: item.id,
              product_id: item.product_id,
              name: item.name
            }))
          };
        })
    );
  }

  toOption(response) {
    return {
      value: response.product_id,
      label: [response.name, response.variant].filter(i => i).join(' - '),
    };
  }

  getByIds(ids: string[]) {
    return this.productService.getProductsByIds(ids).pipe(
      map(products => products.map(p => ({
        value: p.product_id,
        label: p.name,
      }))),
    );
  }
}
