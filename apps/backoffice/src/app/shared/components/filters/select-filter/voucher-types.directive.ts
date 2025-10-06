import { Directive } from '@angular/core';
import { VOUCHER_TYPES } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beVoucherTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: VoucherTypesDirective
    }
  ]
})
export class VoucherTypesDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: VOUCHER_TYPES.VOUCHER, label: trans['voucher.' + VOUCHER_TYPES.VOUCHER] },
        { key: VOUCHER_TYPES.SERVICE, label: trans['voucher.' + VOUCHER_TYPES.SERVICE] },
        { key: VOUCHER_TYPES.DISCOUNT, label: trans['voucher.' + VOUCHER_TYPES.DISCOUNT] },
      ]
    })
  );
}
