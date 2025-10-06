import { Directive } from '@angular/core';
import { IRole } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { ReferenceService } from '@bo/core/services/data';
import { StaffService } from '@bo/core/services/data/staff.service';
import {
  ISuggestionDirective,
  SuggestionDirective,
} from '@bo/shared/components/filters/suggestion-filter/base-suggestion';
import { Observable, of } from 'rxjs';
import { catchError, filter, map, tap } from 'rxjs/operators';

@Directive({
  selector: '[beRole]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: RoleDirective,
    },
  ],
})
export class RoleDirective implements ISuggestionDirective {

  constructor(
    private referenceService: ReferenceService
  ) { }


  getOptions(body: any): Observable<{ rows: any[] }> {
    return this.referenceService.getRoles(body).pipe(
      map(res => {
        const rows = res['data']['roles'] || [];
        return {
          rows: rows.
            filter(role => role && typeof role['id'] === 'string' && role['id'].trim() !== '').map(role => ({ value: role.id, label: role.name }))
        };
      }),
      catchError(err => {
        return of({ rows: [] });
      })
    );
  }

  toOption(response: any) {
    const value = response.id || response.value;

    if (!value) return null;
    return {
      value: value,
      label: response.name || response.label,
    }
  }
}
