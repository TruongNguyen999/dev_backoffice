import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beMarketingChannel]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: MarketingChannelDirective,
    },
  ],
})
export class MarketingChannelDirective {
  constructor(private transloco: TranslocoService) {}

  options$: Observable<
    { key: any; label: string }[]
  > = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 'SMS', label: trans['marketing.sms'] },
        { key: 'In-app', label: trans['marketing.inapp'] },
        { key: 'Email', label: trans['email'] },
        { key: 'Zalo', label: trans['marketing.zalo'] },
      ];
    }),
  );
}
