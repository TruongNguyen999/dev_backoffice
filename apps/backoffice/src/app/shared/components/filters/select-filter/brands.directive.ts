import { Directive } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';
import { BrandService } from '@bo/core/services/data/brand.service';

@Directive({
  selector: '[beBrands]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BrandsDirective,
    },
  ],
})
export class BrandsDirective implements ISelectDirective {
  private reloadTrigger$ = new BehaviorSubject<void>(undefined);

  // options$: Observable<
  //   { key: string; label: string }[]
  // > = this.brandService.getBrands(null).pipe(
  //   map(res => {
  //     const rows = res.data.Brands || [];
  //     return rows.map(i => ({ key: i.id, label: i.name }));
  //   }),
  //   startWith([]),
  // );

  options$: Observable<
    { key: string; label: string }[]
  > = this.reloadTrigger$.pipe(
    switchMap(() => this.brandService.getBrands(null)),
    map(res => {
      const rows = res.data.Brands || [];
      return rows.map(i => ({ key: i.id, label: i.name }));
    }),
    startWith([]),
  );

  // ✅ Gọi hàm này để reload options
  reload(): void {
    this.reloadTrigger$.next();
  }

  constructor(private brandService: BrandService) {}
}
