import { Directive } from '@angular/core';
import { ProductTypeConstants } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beProductTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: ProductTypesDirective,
    },
  ],
})
export class ProductTypesDirective {
  constructor(private transloco: TranslocoService) {}

  options$: Observable<
    { key: any; label: string }[]
  > = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      const rawList = ProductTypeConstants.list();
      return rawList.map(item => ({
        key: item.key,
        label: trans[item.label] || item.label,
      }));

      // return [
      //   { key: 'product', label: trans['product_type.product'] },
      //   { key: 'service', label: trans['product_type.service'] },
      //   { key: 'package', label: trans['product_type.package'] },
      //   { key: 'recipe', label: trans['product_type.recipe'] },
      //   { key: 'modifier', label: trans['product_type.modifier'] },
      //   { key: 'giftcard', label: trans['product_type.giftcard'] },
      //   { key: 'topup', label: trans['product_type.topup'] },
      // ];
    }),
  );
}
