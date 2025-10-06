import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: '[beTags]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: TagsDirective,
    },
  ],
})
export class TagsDirective implements ISuggestionDirective {
  constructor(
    private refService: ReferenceService
  ) {}

  getOptions(body) {
    return this.refService.getTags(body);
  }
}
