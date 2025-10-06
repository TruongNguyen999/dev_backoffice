import { Component, forwardRef, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AUTO_CAMPAIGN_INTERVALS } from '@bepos/models-v1';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-expiry-interval',
  templateUrl: './expiry-interval.component.html',
  styleUrls: ['./expiry-interval.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ExpiryIntervalComponent),
      multi: true
    }
  ]
})
export class ExpiryIntervalComponent extends BaseControlValueAccessor implements OnInit {
  AUTO_CAMPAIGN_INTERVALS = AUTO_CAMPAIGN_INTERVALS;

  constructor(
    @Optional() controlContainer: ControlContainer
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }
  onChange(type: AUTO_CAMPAIGN_INTERVALS) {
    this.control.setValue(type);
  }


}
