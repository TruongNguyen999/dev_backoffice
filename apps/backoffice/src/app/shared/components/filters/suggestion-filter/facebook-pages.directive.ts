import { Directive } from '@angular/core';
import { ConnectService } from '@bo/core/services/data';
import {
  ISuggestionDirective,
  SuggestionDirective,
} from '@bo/shared/components/filters/suggestion-filter/base-suggestion';

@Directive({
  selector: '[beFacebookPages]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: FacebookPagesDirective,
    },
  ],
})

export class FacebookPagesDirective implements ISuggestionDirective {
  constructor(private connectService: ConnectService) {
  }

  getOptions(body) {
    return this.connectService.getFacebookPages(body);
  }
}
