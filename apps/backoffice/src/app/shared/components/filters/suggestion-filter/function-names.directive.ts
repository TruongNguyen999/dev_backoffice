import { Directive } from '@angular/core';
import { ApiLogsService } from '@bo/core/services/data/api-logs.service';
import {
  ISuggestionDirective,
  SuggestionDirective,
} from '@bo/shared/components/filters/suggestion-filter/base-suggestion';
import { map } from 'rxjs/operators';

@Directive({
  selector: '[beFunctionNames]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: FunctionNamesDirective,
    },
  ],
})
export class FunctionNamesDirective implements ISuggestionDirective {
  constructor(private apiLogsService: ApiLogsService) {
  }

  getOptions(body) {
    return this.apiLogsService.getFunctionNames().pipe(
      map(items => ({
        rows: items.rows.map(item => ({
          id: item.func,
          name: item.func,
        })),
      })),
    );
  }
}
