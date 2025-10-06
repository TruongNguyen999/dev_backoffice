import { Component, forwardRef, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DISCOUNT_TYPES } from '@bepos/models-v1';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-discount-types',
  templateUrl: './discount-types.component.html',
  styleUrls: ['./discount-types.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DiscountTypesComponent),
      multi: true
    }
  ]
})
export class DiscountTypesComponent extends BaseControlValueAccessor implements OnInit {
  DISCOUNT_TYPES = DISCOUNT_TYPES;

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  onChange(type: DISCOUNT_TYPES) {
    this.control.setValue(type);
  }

}
