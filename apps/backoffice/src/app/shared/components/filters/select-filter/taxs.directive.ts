import { Directive } from '@angular/core';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { TaxService } from '@bo/core/services/data/tax.service';

@Directive({
  selector: '[beTaxs]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: TaxsDirective,
    },
  ],
})
export class TaxsDirective implements ISelectDirective {
  options$: Observable<
    { key: string; label: string }[]
  > = this.taxService.getTaxs(null).pipe(
    map(res => {
      const rows = res.data.Taxs || [];
      return rows.map(i => ({ key: i.id, label: i.name }));
    }),
    startWith([]),
  );

  constructor(private taxService: TaxService) {}
}
