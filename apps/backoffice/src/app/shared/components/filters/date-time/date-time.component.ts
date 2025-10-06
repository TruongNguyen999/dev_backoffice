import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';

@Component({
  selector: 'be-date-time',
  templateUrl: './date-time.component.html',
  styleUrls: ['./date-time.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: DateTimeComponent,
      multi: true,
    },
  ],
})
export class DateTimeComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label = 'date_time';
  @Input() disabledDate;

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

}
