import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beServices]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: ServicesDirective,
    },
  ],
})
export class ServicesDirective implements ISuggestionDirective {
  constructor(private refService: ReferenceService) {}

  getOptions(body) {
    return this.refService.getServices(body);
  }
}
