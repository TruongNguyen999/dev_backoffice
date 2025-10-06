import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BOOKING_FLOWS, IBookingItem } from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data/schedule.service';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-schedule-create',
  templateUrl: './schedule-create.component.html',
  styleUrls: ['./schedule-create.component.scss']
})
export class ScheduleCreateComponent implements OnInit, OnDestroy {

  formGroup: FormGroup;
  bookingItems: IBookingItem[] = [];

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private scheduleService: ScheduleService,
    private activatedRoute: ActivatedRoute,
  ) {
  }

  ngOnInit(): void {
    this.header.title = 'new_appointment';
    this.createBookingForm();
    this.bindingData();
  }

  ngOnDestroy(): void {
    this.header.title = '';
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

  bindingData() {
    this.activatedRoute.queryParams
      .subscribe(params => {
        this.formGroup.patchValue({
          site_id: params.site_id,
          start_date: params.start_date ? new Date(+params.start_date) : new Date()
        });
      })
  }
}
