import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IBooking } from '@bepos/models-v1';

@Component({
  selector: 'be-select-booking-customer',
  templateUrl: './select-booking-customer.component.html',
  styleUrls: ['./select-booking-customer.component.scss']
})
export class SelectBookingCustomerComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() set booking(v: IBooking) {
    this._booking = v;
    if (v && v.customer_id) {
      this.pendingValue = [
        { _id: v.customer_id, _name: v.customer_name || '-' },
      ];
    }
  }
  get booking() {
    return this._booking;
  }

  pendingValue = [];

  visibleCustomerModal = false;

  private _booking: IBooking;

  constructor() { }

  ngOnInit() { }

  onOkCreateCustomer(response: any) {
    this.pendingValue = [
      ...this.pendingValue,
      { _id: response.id, _name: [response.first_name, response.mid_name, response.last_name].filter(n => n).join(' ') }
    ];
    this.formGroup.patchValue({
      customer_id: response.id
    })
  }
}
