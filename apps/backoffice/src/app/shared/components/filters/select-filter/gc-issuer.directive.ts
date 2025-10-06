import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: 'be-select-filter[beGcIssuer]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: GcIssuerDirective
    }
  ]
})
export class GcIssuerDirective implements ISelectDirective {
  constructor(
    private refService: ReferenceService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.refService
    .getGiftCardIssuers()
    .pipe(
      map(data => data.map(i => ({ key: i.id, label: i.name }))),
      startWith([])
    );
}
