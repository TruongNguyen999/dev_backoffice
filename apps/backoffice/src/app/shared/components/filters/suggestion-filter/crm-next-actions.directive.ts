import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beCrmNextActions]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: CrmNextActionsDirective
    }
  ]
})
export class CrmNextActionsDirective implements ISuggestionDirective {

  constructor(private refService: ReferenceService) {}

  getOptions(body) {
    return this.refService.searchCrmNextActions(body);
  }
}
