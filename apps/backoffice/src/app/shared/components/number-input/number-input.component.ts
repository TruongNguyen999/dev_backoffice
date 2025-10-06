import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '../base-control-value-accessor';

@Component({
  selector: 'be-number-input',
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: NumberInputComponent,
      multi: true,
    },
  ]
})
export class NumberInputComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label = '';
  @Input() placeHolder = '';
  @Input() min = 0;
  @Input() max = Infinity;
  @Input() formatter = (value) => value;

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

}
