import { Directive } from '@angular/core';
import { VOUCHER_SOURCES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beVoucherSources]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: VoucherSourcesDirective
    }
  ]
})
export class VoucherSourcesDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: VOUCHER_SOURCES.MARKETING, label: trans[VOUCHER_SOURCES.MARKETING] },
        { key: VOUCHER_SOURCES.BEPOS, label: trans[VOUCHER_SOURCES.BEPOS] }
      ]
    })
  );

}
