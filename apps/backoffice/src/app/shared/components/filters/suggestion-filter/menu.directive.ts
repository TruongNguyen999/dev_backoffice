import { Directive } from '@angular/core';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { SuggestionDirective } from '@bo/shared/components/filters/suggestion-filter/base-suggestion';

@Directive({
  selector: '[beMenu]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: MenuDirective,
    },
  ],
})
export class MenuDirective {

  constructor(private menuOrderingService: MenuOrderingService) {
  }

  getOptions(body) {
    return this.menuOrderingService.search(body);
  }

  toOption(response) {
    return {
      value: response.id,
      label: response.name,
    };
  }

}
