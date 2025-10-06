import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { getEmployeeFullName } from '@bo/core/utils/employee-util';

@Directive({
  selector: '[beEmployees]',
  providers: [
    {
      provide: SuggestionDirective,
      useExisting: EmployeesDirective,
    },
  ],
})
export class EmployeesDirective implements ISuggestionDirective {
  constructor(private refService: ReferenceService) { }

  getOptions(body: any) {
    return this.refService.getEmployees(body).pipe(
      map(res => {
        if(res && res.data){
          const rows = res.data.Employees || [];
          return {
            rows: rows.
              filter(e => e && typeof e['id'] === 'string' && e['id'].trim() !== '')
              .map(emp => ({ value: emp.id, label: getEmployeeFullName(emp) }))
          };
        }
        return of([]);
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
