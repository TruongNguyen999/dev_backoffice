import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: 'be-suggestion-filter[beAdjustments]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: AdjustmentsDirective
    }
  ]
})
export class AdjustmentsDirective implements ISuggestionDirective {

  constructor(
    private refService: ReferenceService
  ) { }

  getOptions(body) {
    return this.refService.getAdjustments(body)
  }
}
