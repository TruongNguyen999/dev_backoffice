import { Directive } from '@angular/core';
import { ISelectDirective, SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beMarketingType]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: MarketingTypeDirective
    }
  ]
})
export class MarketingTypeDirective implements ISelectDirective{

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'manual', label: trans['marketing.manual_campaign'] },
        { key: 'auto', label: trans['marketing.auto_campaign'] },
      ]
    })
  );
}
