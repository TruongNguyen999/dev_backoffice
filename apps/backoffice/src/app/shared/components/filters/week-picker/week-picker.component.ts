import { Component, EventEmitter, forwardRef, Input, OnDestroy, OnInit, Optional, Output } from '@angular/core';
import { ControlContainer, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';
import { endOfToday, endOfWeek, format, startOfToday, startOfWeek, subYears } from 'date-fns';
import { Subject } from 'rxjs';
import { filter, startWith, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-week-picker',
  templateUrl: './week-picker.component.html',
  styleUrls: ['./week-picker.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => WeekPickerComponent),
      multi: true
    }
  ]
})
export class WeekPickerComponent extends BaseControlValueAccessor implements OnInit, OnDestroy {
  @Input() label = 'period';
  @Input() freeSelect?= false;
  @Input() hasLabel = true;
  @Output() changeValue = new EventEmitter();

  format = '';

  weekControl = new FormControl();

  private destroyed$ = new Subject();

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    if (this.control) {
      this.valueChangesOf(this.control)
        .pipe(
          filter(value => value && Array.isArray(value) && value.length === 2),
          takeUntil(this.destroyed$)
        )
        .subscribe(([startDate, __]) => {
          this.weekControl.setValue(startDate, { emitEvent: false })

        });
    }

    this.valueChangesOf(this.weekControl)
      .subscribe(value => {
        const weekRange = [startOfWeek(value || new Date()), endOfWeek(value || new Date())];
        this.control.setValue(weekRange);

        this.format = `${format(weekRange[0], 'd/M')} - ${format(weekRange[1], 'd/M')}, yyyy`;

        if (this.changeValue) {
          this.changeValue.emit();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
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

  valueChangesOf(control: FormControl) {
    return control.valueChanges.pipe(
      startWith<any, any>(control.value)
    );
  }

  writeValue(obj: any): void {
    if (obj && Array.isArray(obj) && obj.length === 2) {
      this.formControlDirective.valueAccessor.writeValue(obj[0]);
    } else {
      this.formControlDirective.valueAccessor.writeValue(obj);
    }
  }

}