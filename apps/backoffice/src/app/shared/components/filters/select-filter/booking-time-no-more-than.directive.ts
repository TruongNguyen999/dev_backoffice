import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beBookingTimeNoMoreThan]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BookingTimeNoMoreThanDirective,
    },
  ],
})
export class BookingTimeNoMoreThanDirective {

  constructor(private transloco: TranslocoService) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 1, label: `1 ${trans['online_booking.month']}` },
        { key: 2, label: `2 ${trans['online_booking.months']}` },
        { key: 3, label: `3 ${trans['online_booking.months']}` },
        { key: 4, label: `4 ${trans['online_booking.months']}` },
        { key: 5, label: `5 ${trans['online_booking.months']}` },
        { key: 6, label: `6 ${trans['online_booking.months']}` },
      ];
    }),
  );
}
