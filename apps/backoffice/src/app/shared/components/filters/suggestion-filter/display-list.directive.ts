import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { SuggestionDirective } from '@bo/shared/components/filters/suggestion-filter/base-suggestion';

@Directive({
  selector: '[beDisplayList]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: DisplayListDirective,
    },
  ],
})
export class DisplayListDirective {

  constructor(private refService: ReferenceService) { }

  getOptions(body) {
    return this.refService.getDisplayList(body);
  }
}
