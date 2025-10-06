import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BOOKING_FLOWS, BOOKING_SOURCES, BOOKING_STATUS, IBooking, IBookingItem } from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data/schedule.service';
import { HeaderService } from '@bo/core/services/header.service';
import { BOOKING_COLORS } from '@bo/schedule/constants/colors';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-schedule-detail',
  templateUrl: './schedule-detail.component.html',
  styleUrls: ['./schedule-detail.component.scss']
})

export class ScheduleDetailComponent implements OnInit {
  BOOKING_COLOR = BOOKING_COLORS;
  BOOKING_STATUS = BOOKING_STATUS;

  formGroup: FormGroup;
  bookingItems: IBookingItem[] = [];
  booking: IBooking;
  isLoading = false;
  disabledRemoveService = false;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }
  get customer_id() {
    return this.formGroup.get('customer_id') as FormControl;
  }
  get start_date() {
    return this.formGroup.get('start_date') as FormControl;
  }
  get site_id() {
    return this.formGroup.get('site_id') as FormControl;
  }

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private scheduleService: ScheduleService,
    private activatedRoute: ActivatedRoute,
  ) {
  }

  ngOnInit(): void {
    this.createBookingForm();
    this.getBookingDetail();
  }

  createBookingForm() {
    this.formGroup = this.fb.group({
      id: null,
      customer_id: [null, Validators.required],
      site_id: [null, Validators.required],
      start_date: [new Date(), Validators.required],
      tags: null,
      notes: null,
      flow: BOOKING_FLOWS.SERVICES
    });
  }

  getBookingDetail() {
    this.isLoading = true;
    this.scheduleService.getBookingDetail({ id: this.id })
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe((booking) => {
        const status = booking ? (booking.status || BOOKING_STATUS.UNSCHEDULED) : BOOKING_STATUS.UNSCHEDULED;
        const source = booking ? booking.source : null;
        const flow = booking ? booking.flow : null;

        if (flow === BOOKING_FLOWS.FROM_PACKAGE && [BOOKING_SOURCES.MOBILE, BOOKING_SOURCES.ONLINE].indexOf(source) !== -1) {
          this.customer_id.disable();
        }

        if (
          [BOOKING_SOURCES.MOBILE, BOOKING_SOURCES.ONLINE].indexOf(source) !== -1
          && [BOOKING_STATUS.UNSCHEDULED, BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.PENDING].indexOf(status) === -1
        ) {
          this.start_date.disable();
          this.disabledRemoveService = true;
        }

        if ([BOOKING_STATUS.UNSCHEDULED, BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.PENDING].indexOf(status) === -1) {
          this.site_id.disable();
        }

        this.formGroup.patchValue({
          id: booking.id,
          customer_id: booking.customer_id,
          site_id: booking.site_id,
          start_date: new Date(booking.start_date),
          tags: booking.tags || [],
          notes: booking.notes,
          flow: booking.flow
        });
        this.bookingItems = booking.items;
        this.booking = booking;
      });
  }

}

