import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beBookableProducts]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: BookableProductsDirective
    }
  ]
})
export class BookableProductsDirective implements ISuggestionDirective {
  constructor(private refService: ReferenceService) {}

  getOptions(body) {
    return this.refService.getBookableProducts(body);
  }

  toOption(response: any) {
    return {
      value: JSON.stringify({ id: response.id || response._id, duration: response._duration }),
      label: response.name || response._name || response._full_name,
    }
  }
}
