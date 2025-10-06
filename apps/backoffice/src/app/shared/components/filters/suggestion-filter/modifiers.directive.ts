import { Directive } from '@angular/core';
import { InventoryService, ProductService, ReferenceService } from '@bo/core/services/data';
import { SuggestionDirective } from '@bo/shared/components/filters/suggestion-filter/base-suggestion';
import { map } from 'rxjs/operators';

@Directive({
  selector: '[beModifiers]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: ModifiersDirective,
    },
  ],
})
export class ModifiersDirective {

  constructor(private productService: ProductService, private referenceService: ReferenceService) {
  }

  getOptions(body) {
    return this.referenceService.getModifiers(body);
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
