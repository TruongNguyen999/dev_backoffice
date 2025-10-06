import { Directive } from '@angular/core';
import { BOOKING_STATUS } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ISelectDirective, SelectDirective } from './base-select';

@Directive({
  selector: '[beBookingStatus]',
  providers: [
    {
      provide: SelectDirective,
      useExisting: BookingStatusDirective
    }
  ]
})
export class BookingStatusDirective implements ISelectDirective {

  constructor(
    private transloco: TranslocoService
  ) { }

  options$: Observable<{ key: string; label: string }[]> = this.transloco.langChanges$.pipe(
    switchMap(lang => this.transloco.selectTranslation(lang)),
    map(trans => {
      return [
        { key: BOOKING_STATUS.ACCEPTED, label: trans[`booking.${BOOKING_STATUS.ACCEPTED}`] },
        { key: BOOKING_STATUS.ARRIVED, label: trans[`booking.${BOOKING_STATUS.ARRIVED}`] },
        { key: BOOKING_STATUS.CANCELLED, label: trans[`booking.${BOOKING_STATUS.CANCELLED}`] },
        { key: BOOKING_STATUS.COMPLETED, label: trans[`booking.${BOOKING_STATUS.COMPLETED}`] },
        { key: BOOKING_STATUS.UNSCHEDULED, label: trans[`booking.${BOOKING_STATUS.UNSCHEDULED}`] },
        { key: BOOKING_STATUS.NO_SHOW, label: trans[`booking.${BOOKING_STATUS.NO_SHOW}`] },
        { key: BOOKING_STATUS.PENDING, label: trans[`booking.${BOOKING_STATUS.PENDING}`] },
        { key: BOOKING_STATUS.STARTED, label: trans[`booking.${BOOKING_STATUS.STARTED}`] },
      ];
    })
  )
}
