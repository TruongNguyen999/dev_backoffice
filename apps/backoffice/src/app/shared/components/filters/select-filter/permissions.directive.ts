import { Directive } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { StaffService } from '@bo/core/services/data/staff.service';

@Directive({
  selector: '[bePermissions]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: PermissionsDirective,
    },
  ],
})
export class PermissionsDirective implements ISelectDirective {
  constructor(
    private staffService: StaffService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.staffService.getPermissions({})
    .pipe(
      map((res) => {
        const permissions = res['data']['Permissions'] || [];
        return permissions.map(c => ({
          key: c.id,
          label: c.name
        }))
      }),
      startWith([]),
    );


  getByIds(ids: string[]) {
    // return this.refService.getCategoriesByIds(ids).pipe(
    //   map(categories => categories.map(c => ({ key: c.id, label: c.name }))),
    // );
    return of([]);
  }
}
