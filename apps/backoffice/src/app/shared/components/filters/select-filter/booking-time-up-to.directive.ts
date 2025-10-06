import { Directive } from '@angular/core';
import { SelectDirective } from '@bo/shared/components/filters/select-filter/base-select';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Directive({
  selector: '[beBookingTimeUpTo]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BookingTimeUpToDirective,
    },
  ],
})
export class BookingTimeUpToDirective {

  constructor(private transloco: TranslocoService) {
  }

  options$: Observable<{ key: any; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: 0, label: `0 ${trans['minute']}` },
        { key: 0.5, label: `30 ${trans['minutes']}` },
        { key: 1, label: `1 ${trans['hour']}` },
        { key: 2, label: `2 ${trans['hours']}` },
        { key: 4, label: `4 ${trans['hours']}` },
        { key: 8, label: `8 ${trans['hours']}` },
        { key: 12, label: `12 ${trans['hours']}` },
        { key: 24, label: `24 ${trans['hours']}` },
        { key: 48, label: `48 ${trans['hours']}` },
      ];
    }),
  );
}
