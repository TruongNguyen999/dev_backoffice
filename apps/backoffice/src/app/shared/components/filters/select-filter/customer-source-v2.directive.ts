import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCustomerSourcesV2]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CustomerSourcesV2Directive
    }
  ]
})
export class CustomerSourcesV2Directive implements ISelectDirective {
  options$: Observable<
    { key: string; label: string }[]
  > = this.refService.getCrmSourcesV2().pipe(
    map(res => res.data.CustomerSources.map(i => ({ key: i.id, label: i.name }))),
    startWith([]),
  );

  constructor(
    private refService: ReferenceService
  ) { }

}
