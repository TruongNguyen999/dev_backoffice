import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import {
  BOOKING_FLOWS,
  BOOKING_SOURCES,
  BOOKING_STATUS,
  IBooking,
  IBookingItem,
  IReqSaveBooking,
} from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data/schedule.service';
import { TranslocoService } from '@ngneat/transloco';
import { differenceInSeconds, startOfDay } from 'date-fns';
import { NzMessageService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-base-schedule-detail',
  templateUrl: './base-schedule-detail.component.html',
  styleUrls: ['./base-schedule-detail.component.scss'],
})
export class BaseScheduleDetailComponent implements OnInit, OnDestroy {
  BOOKING_FLOWS = BOOKING_FLOWS;

  @Input() formGroup: FormGroup;
  @Input() booking: IBooking;
  @Input() bookingItems: IBookingItem[] = [];
  @Input() isLoading = false;
  @Input() disabledRemoveService = false;

  destroyed$ = new Subject();

  deleting = false;
  saving = false;

  get flow() {
    return this.formGroup.get('flow') as FormControl;
  }

  get canDelete() {
    if (!(this.booking && this.booking.id)) return false;
    if ([BOOKING_SOURCES.ONLINE, BOOKING_SOURCES.MOBILE].indexOf(this.booking.source) !== -1) return false;
    return [BOOKING_STATUS.NO_SHOW, BOOKING_STATUS.COMPLETED].indexOf(this.booking.status) === -1;
  }

  constructor(
    private scheduleService: ScheduleService,
    private router: Router,
    private msg: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.flow.valueChanges
      .pipe(
        takeUntil(this.destroyed$),
      )
      .subscribe(() => {
        this.bookingItems.splice(0, this.bookingItems.length);
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onDelete() {
    if (this.booking && this.booking.id) {
      this.deleting = true;
      this.scheduleService.deleteBooking(this.booking.id)
        .pipe(
          takeUntil(this.destroyed$),
          finalize(() => this.deleting = false),
        )
        .subscribe(() => this.router.navigate(['/schedule']));
    }
  }

  onCreateNewAppointment() {
    this.router.navigate(['/schedule/create']);
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    if (this.flow.value === BOOKING_FLOWS.SERVICES && !this.bookingItems.length) {
      this.msg.error(this.transloco.translate('errors.noServicePicked'));
      return;
    }
    if (this.flow.value === BOOKING_FLOWS.FROM_PACKAGE && !this.bookingItems.filter(i => !!i.checked).length) {
      this.msg.error(this.transloco.translate('errors.noServicePicked'));
      return;
    }

    const formInfo = this.formGroup.getRawValue();

    const startDate = (new Date(formInfo.start_date)).getTime();

    const request: IReqSaveBooking = {
      id: this.booking ? this.booking.id : null,
      customer_id: formInfo.customer_id,
      notes: formInfo.notes,
      site_id: formInfo.site_id,
      start_date: startDate,
      start_time: differenceInSeconds(startDate, startOfDay(startDate)),
      tags: formInfo.tags,
      items: this.flow.value === BOOKING_FLOWS.SERVICES
        ? this.bookingItems.map(i => ({
          employee_id: i.employee_id,
          product_id: i.product_id,
          staff: i.staff,
          quantity: 1,
        }))
        : this.bookingItems.filter(i => !!i.checked).map(i => ({
          employee_id: i.employee_id,
          product_id: i.product_id,
          staff: i.staff,
          redeem_with_package_id: i.redeem_with_package_id,
          redeem_with_package_item_id: i.redeem_with_package_item_id,
          quantity: 1,
        })),
    };

    this.saving = true;
    this.scheduleService.createBooking(request)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.saving = false),
      )
      .subscribe(({ id }) => {
        if (!this.booking) {
          this.router.navigate(['/schedule/detail', id]);
        }
      });
  }
}
