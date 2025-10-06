import { Component, Input, Optional } from '@angular/core';
import { FormControl } from '@angular/forms';
import { endOfToday, startOfToday, subYears } from 'date-fns';
import { DATE_RESTRICTION } from '../../models/date-restriction';

@Component({
  selector: 'be-week-picker-v2',
  templateUrl: './week-picker.component.html',
  styleUrls: ['./week-picker.component.scss'],
})
export class WeekPickerComponent {

  @Input() label: string;
  @Input() control: FormControl;
  @Input() clearable = true;

  @Input() dateRestriction: DATE_RESTRICTION = DATE_RESTRICTION.NONE;
  @Input() @Optional() isValidDate: (date: Date) => boolean;

  get errorKeys() {
    if (!this.control.errors) return [];

    return Object.entries(this.control.errors).filter(([_, isError]) => isError).map(([key, _]) => key);
  }

  disabledDate = (date: Date) => {
    switch (this.dateRestriction) {
      case DATE_RESTRICTION.NONE:
        return false;
      case DATE_RESTRICTION.PAST:
        return !(date <= endOfToday());
      case DATE_RESTRICTION.FUTURE:
        return !(date >= endOfToday());
      case DATE_RESTRICTION.CUSTOM:
        return !this.isValidDate(date);
      default:
        return false;
    }
  }

}
