import { Directive } from '@angular/core';
import { InventoryService, ReferenceService } from '@bo/core/services/data';
import {
  ISuggestionDirective,
  SuggestionDirective,
} from '@bo/shared/components/filters/suggestion-filter/base-suggestion';

@Directive({
  selector: '[beOptionGroups]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: OptionGroupsDirective,
    },
  ],
})
export class OptionGroupsDirective implements ISuggestionDirective {
  constructor(private inventoryService: InventoryService, private referenceService: ReferenceService) {
  }

  getOptions(body) {
    return this.inventoryService.getOptionGroups();
  }

  toOption(response) {
    return {
      value: response.id,
      label: response.name,
    };
  }

}
