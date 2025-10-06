import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-percent-input',
  templateUrl: './percent-input.component.html',
  styleUrls: ['./percent-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: PercentInputComponent,
      multi: true,
    },
  ],
})
export class PercentInputComponent extends BaseControlValueAccessor implements OnInit {

  @Input() label = '';
  @Input() placeHolder = '';

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  formatterPercent = (value: number) => `${value || 0} %`;
  parserPercent = (value: string) => value.replace(' %', '');

}
