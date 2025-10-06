import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'be-expiry-after',
  templateUrl: './expiry-after.component.html',
  styleUrls: ['./expiry-after.component.scss']
})
export class ExpiryAfterComponent implements OnInit {

  @Input() formGroup: FormGroup;
  get expiry_after_enabled() {
    return this.formGroup.get('expiry_after_enabled') as FormControl;
  }

  constructor() { }

  ngOnInit() {
  }

}
