import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beBookingTimeCancel]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BookingTimeCancelDirective,
    },
  ],
})
export class BookingTimeCancelDirective {

  constructor(private transloco: TranslocoService) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 0, label: `0 ${trans['hour']}` },
        { key: 2, label: `2 ${trans['hours']}` },
        { key: 4, label: `4 ${trans['hours']}` },
        { key: 8, label: `8 ${trans['hours']}` },
      ];
    }),
  );
}
