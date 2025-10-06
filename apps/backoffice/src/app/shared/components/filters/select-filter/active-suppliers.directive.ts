import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beActiveSuppliers]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ActiveSuppliersDirective,
    },
  ],
})
export class ActiveSuppliersDirective implements ISelectDirective {

  constructor(private refService: ReferenceService) {}

  options$: Observable<
    { key: string; label: string }[]
    > = this.refService.getSuppliers().pipe(
    map(res => {
      const data = res.data.Suppliers || [];
      return data.map(i => ({ key: i.id, label: i.name }));
    }),
    startWith([]),
  );
}
