import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IBookingItem } from '@bepos/models-v1';

@Component({
  selector: 'be-select-booking-services',
  templateUrl: './select-booking-services.component.html',
  styleUrls: ['./select-booking-services.component.scss']
})
export class SelectBookingServicesComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() bookingItems: IBookingItem[];
  @Input() disabledRemoveService = false;

  get site_id() {
    return this.formGroup.get('site_id') as FormGroup;
  }
  get start_date() {
    return this.formGroup.get('start_date') as FormGroup;
  }

  constructor() {
  }

  ngOnInit(): void {
  }

  onAddRow() {
    if (this.bookingItems.length > 100) return;
    this.bookingItems.push({
      product_id: null,
      __is_new: true
    });
  }

  onRemoveRow(index: number) {
    this.bookingItems.splice(index, 1);
  }
}
