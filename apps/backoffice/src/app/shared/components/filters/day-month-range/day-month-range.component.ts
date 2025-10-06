import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { isEqual } from 'lodash-es';
import { distinctUntilChanged, startWith } from 'rxjs/operators';

const days = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
  19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

@Component({
  selector: 'be-day-month-range',
  templateUrl: './day-month-range.component.html',
  styleUrls: ['./day-month-range.component.scss']
})
export class DayMonthRangeComponent implements OnInit {
  @Input() label = '';
  @Input() control: FormControl = new FormControl([20, 1, 21, 3]);

  days = days;
  months = months;

  formGroup: FormGroup;

  constructor (
    private fb: FormBuilder
  ) { }

  ngOnInit () {
    this.formGroup = this.fb.group({
      startDay: null,
      startMonth: null,
      endDay: null,
      endMonth: null
    });

    this.control.valueChanges.pipe(
      startWith<any, any>(this.control.value),
      distinctUntilChanged((v1, v2) => isEqual(v1, v2))
    ).subscribe((value) => {
      if (!value || !Array.isArray(value)) {
        return;
      }

      const [startDay, startMonth, endDay, endMonth] = value;

      if (!startDay || !startMonth || !endDay || !endMonth) {
        return;
      }

      this.formGroup.patchValue({
        startDay,
        startMonth,
        endDay,
        endMonth
      });
    });

    this.formGroup.valueChanges
      .pipe(distinctUntilChanged((v1, v2) => isEqual(v1, v2)))
      .subscribe(
        ({ startDay, startMonth, endDay, endMonth }) => {
          this.control.patchValue([startDay, startMonth, endDay, endMonth]);
        });
  }

}
