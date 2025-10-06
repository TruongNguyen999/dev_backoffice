import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beCrmChannels]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: CrmChannelsDirective
    }
  ]
})
export class CrmChannelsDirective implements ISuggestionDirective {

  constructor( private refService: ReferenceService ) { }

  getOptions(body) {
    return this.refService.searchCrmChannel(body);
  }

}
