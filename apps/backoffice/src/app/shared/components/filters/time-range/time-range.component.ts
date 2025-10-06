import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { combineLatest, Subject } from 'rxjs';
import { filter, skip, startWith, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-time-range',
  templateUrl: './time-range.component.html',
  styleUrls: ['./time-range.component.scss']
})
export class TimeRangeComponent implements OnInit, OnDestroy {
  @Input() label = 'time_range';
  @Input() control: FormControl;

  fromControl = new FormControl();
  toControl = new FormControl();

  private destroyed$ = new Subject();

  constructor() {}

  ngOnInit() {
    if (this.control) {
      this.valueChangesOf(this.control)
        .pipe(
          filter(value => value && Array.isArray(value) && value.length === 2),
          takeUntil(this.destroyed$)
        )
        .subscribe(([from, to]) => {
          if (this.fromControl.value === from && this.toControl.value === to) {
            return;
          }

          this.fromControl.setValue(from, { emitEvent: false });
          this.toControl.setValue(to, { emitEvent: false });
        });
    }

    combineLatest([
      this.valueChangesOf(this.fromControl),
      this.valueChangesOf(this.toControl)
    ])
      .pipe(skip(1))
      .subscribe(([from, to]) => {
        this.control.setValue([from || null, to || null]);
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  valueChangesOf(control: FormControl) {
    return control.valueChanges.pipe(startWith<any, any>(control.value));
  }
}
