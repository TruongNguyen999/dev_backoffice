import { Directive } from '@angular/core';
import { MarketingService, ReferenceService } from '@bo/core/services/data';
import { map } from 'rxjs/operators';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';

@Directive({
  selector: 'be-suggestion-filter[beZaloTemplate]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: ZaloTemplateDirective,
    },
  ],
})
export class ZaloTemplateDirective implements ISuggestionDirective {
  constructor(private marketingService: MarketingService) {}

  getOptions(body) {
    return this.marketingService
      .getZaloTemplate(body)
      .pipe(map(data => ({ rows: data })));
  }

  toOption(response: any) {
    return {
      ...response,
      value: response.templateId,
      label: response.templateName,
    };
  }
}
