import { Directive } from '@angular/core';
import { VOUCHER_STATUS } from '@bepos/models-v1';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beVoucherStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: VoucherStatusDirective
    }
  ]
})
export class VoucherStatusDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: VOUCHER_STATUS.ACTIVE, label: trans[VOUCHER_STATUS.ACTIVE] },
        { key: VOUCHER_STATUS.REDEEMED, label: trans[VOUCHER_STATUS.REDEEMED] },
      ]
    })
  );
}
