import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCustomerSources]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CustomerSourcesDirective
    }
  ]
})
export class CustomerSourcesDirective implements ISelectDirective {
  options$: Observable<
    { key: string; label: string }[]
  > = this.refService.getCrmSources().pipe(
    map(res => {
      const rows = res.data.CustomerSources || [];
      return rows.map(i => ({ key: i.id, label: i.name }))
    }),
    startWith([]),
  );

  constructor(
    private refService: ReferenceService
  ) { }

}
