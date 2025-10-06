import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'be-booking-status-filter',
  templateUrl: './booking-status-filter.component.html',
  styleUrls: ['./booking-status-filter.component.scss']
})
export class BookingStatusFilterComponent implements OnInit {

  @Input() control: FormControl;

  siteOptions$: any[];

  constructor() {
    this.siteOptions$ = [
      'accepted',
      'arrived',
      'draft',
      'cancelled',
      'started',
      'noshow',
      'completed',
      'pending'
    ].map(status => ({
      key: status,
      label: status
    }));
  }

  ngOnInit() {
  }

}
