import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'be-automation-expiry-on',
  templateUrl: './automation-expiry-on.component.html',
  styleUrls: ['./automation-expiry-on.component.scss']
})
export class AutomationExpiryOnComponent implements OnInit {

  @Input() formGroup: FormGroup;
  get automation_expiry_on_enabled() {
    return this.formGroup.get('automation_expiry_on_enabled') as FormControl;
  }

  constructor() { }

  ngOnInit() {
  }

}
