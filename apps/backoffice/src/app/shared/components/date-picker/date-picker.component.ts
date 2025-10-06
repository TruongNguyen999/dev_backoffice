import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { endOfToday, startOfToday, subYears } from 'date-fns';
import { BaseControlValueAccessor } from '../base-control-value-accessor';

@Component({
  selector: 'be-date-picker',
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: DatePickerComponent,
      multi: true,
    },
  ]
})
export class DatePickerComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label = '';
  @Input() freeSelect? = false;
  @Input() disabledDateRange: any;
  @Input() showClearButton = true
  @Input() showTime: boolean = false;
  
  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  disabledDate = (date: Date) => {
    if (!date) {
      return false;
    }

    return !(
      date <= endOfToday()
      && date >= subYears(startOfToday(), 1)
    );
  };
}
