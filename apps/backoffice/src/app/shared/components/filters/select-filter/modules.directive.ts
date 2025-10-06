import { Directive } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { StaffService } from '@bo/core/services/data/staff.service';

@Directive({
  selector: '[beModules]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ModulesDirective,
    },
  ],
})
export class ModulesDirective implements ISelectDirective {
  constructor(
    private staffService: StaffService,
  ) {
  }

  options$: Observable<{ key: string; label: string }[]> = this.staffService.getModules({})
    .pipe(
      map((res) => {
        const modules = res['data']['Modules'] || [];
        return modules.map(c => ({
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
