import { Directive, Input, OnInit } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { SelectDirective } from './base-select';

@Directive({
  selector: '[beSuggestedProducts]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: SuggestedProductsDirective,
    },
  ],
})
export class SuggestedProductsDirective {
  @Input('beSuggestedProducts') set products(value) {
    if (value) {
      this.products$.next(value);
    }
  }

  products$ = new BehaviorSubject([]);

  constructor(private refService: ReferenceService) {}

  options$: Observable<{ key: string; label: string }[]> = this.products$.pipe(
    map(products => products.map(p => ({ key: p.id, label: p.name }))),
  );
}
