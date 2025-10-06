import { Directive } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCustomerGroups]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CustomerGroupsDirective,
    },
  ],
})
export class CustomerGroupsDirective implements ISelectDirective {
  options$: Observable<
    { key: string; label: string }[]
  > = this.refService.getListCustomerGroup().pipe(
    map(res => {
      if (res && res.data) {
        const data = res.data.CustomerGroups || [];
        return data.map(i => ({ key: i.id, label: i.name }));
      }
      return [];
    }),
    startWith([]),
  );

  constructor(private refService: ReferenceService) {}
}
