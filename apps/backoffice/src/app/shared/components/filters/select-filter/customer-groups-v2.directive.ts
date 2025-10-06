import { Directive } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { Observable } from 'rxjs';
import { map, startWith, withLatestFrom } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCustomerGroupsV2]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CustomerGroupsV2Directive,
    },
  ],
})
export class CustomerGroupsV2Directive implements ISelectDirective {
  options$: Observable<
    { key: string; label: string }[]
  > = this.refService.getListCustomerGroup().pipe(
    withLatestFrom(this.appContext.user$),
    map(([res, user]) => {
      if (res && res.data) {
        const data = res.data.CustomerGroups || [];
        return data.map(i => {
          const companyId = `${user.company_id}-`;
          const id = i.id;

          return {
            key: id.startsWith(companyId) ? id.replace(companyId, '') : id,
            label: i.name,
          };
        });
      }
      return [];
    }),
    startWith([]),
  );

  constructor(
    private refService: ReferenceService,
    private appContext: AppContext,
  ) { }
}
