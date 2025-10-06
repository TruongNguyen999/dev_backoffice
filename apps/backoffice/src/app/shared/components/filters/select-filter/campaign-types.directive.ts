import { Directive } from '@angular/core';
import { MARKETING_CAMPAIGN_TYPES } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beCampaignTypes]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: CampaignTypesDirective
    }
  ]
})
export class CampaignTypesDirective implements ISelectDirective {

  constructor(private transloco: TranslocoService) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: MARKETING_CAMPAIGN_TYPES.DISCOUNT, label: trans['marketing.' + MARKETING_CAMPAIGN_TYPES.DISCOUNT] },
        { key: MARKETING_CAMPAIGN_TYPES.SERVICE, label: trans['marketing.' + MARKETING_CAMPAIGN_TYPES.SERVICE] },
        { key: MARKETING_CAMPAIGN_TYPES.VOUCHER, label: trans['marketing.' + MARKETING_CAMPAIGN_TYPES.VOUCHER] },
        { key: MARKETING_CAMPAIGN_TYPES.CUSTOM, label: trans['marketing.' + MARKETING_CAMPAIGN_TYPES.CUSTOM] },
      ];
    })
  );
}
