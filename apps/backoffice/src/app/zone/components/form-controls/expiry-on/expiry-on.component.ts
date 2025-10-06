import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'be-expiry-on',
  templateUrl: './expiry-on.component.html',
  styleUrls: ['./expiry-on.component.scss']
})
export class ExpiryOnComponent implements OnInit {

  @Input() formGroup: FormGroup;
  get expiry_on_enabled() {
    return this.formGroup.get('expiry_on_enabled') as FormControl;
  }

  constructor() { }

  ngOnInit() {
  }

}
