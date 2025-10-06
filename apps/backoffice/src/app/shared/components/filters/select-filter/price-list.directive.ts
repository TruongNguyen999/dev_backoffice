import { Directive } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { PriceListService } from '@bo/core/services/data';

@Directive({
  selector: '[bePriceLists]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: PriceListsDirective,
    },
  ],
})
export class PriceListsDirective implements ISelectDirective {
  private reloadTrigger$ = new BehaviorSubject<void>(undefined);

  options$: Observable<
    { key: string; label: string }[]
  > = this.reloadTrigger$.pipe(
    switchMap(() => this.pricelistService.search(null)),
    map(res => {
      const rows = res.data.priceLists || [];
      return rows.map(i => {
        return {
          key: i.id,
          label: i.name,
        };
      });
    }),
    startWith([]),
  );

  reload(): void {
    this.reloadTrigger$.next();
  }

  constructor(private pricelistService: PriceListService) {}
}
