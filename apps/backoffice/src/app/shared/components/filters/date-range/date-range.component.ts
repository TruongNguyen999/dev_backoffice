import { Component, EventEmitter, forwardRef, Input, OnDestroy, OnInit, Optional, Output } from '@angular/core';
import { ControlContainer, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import {
  endOfDay,
  endOfMonth,
  endOfToday,
  endOfYesterday, startOfDay,
  startOfMonth,
  startOfToday,
  startOfYesterday,
  subDays,
  subYears,
} from 'date-fns';
import { PresetRanges } from 'ng-zorro-antd';
import { Observable, Subject } from 'rxjs';
import { map, startWith, switchMap, takeUntil } from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';

@Component({
  selector: 'be-date-range',
  templateUrl: './date-range.component.html',
  styleUrls: ['./date-range.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateRangeComponent),
      multi: true
    }
  ]
})
export class DateRangeComponent extends BaseControlValueAccessor implements OnInit, OnDestroy {
  @Input() label = 'period';
  @Input() freeSelect? = false;
  @Input() hasLabel = true;

  @Output() changeValue = new EventEmitter();

  presetRanges$: Observable<PresetRanges>;

  dateRangeControl = new FormControl();

  private destroyed$ = new Subject();

  constructor(
    @Optional() controlContainer: ControlContainer,
    private transloco: TranslocoService,
  ) {
    super(controlContainer);
    this.presetRanges$ = this.buildPresetRanges();
  }

  ngOnInit() {
    if (this.control) {
      this.valueChangesOf(this.control)
        .pipe(
          takeUntil(this.destroyed$)
        )
        .subscribe(value => {
          if (value && Array.isArray(value) && value.length === 2) {
            const [startDate, endDate] = value;
            this.dateRangeControl.setValue([startDate, endDate], { emitEvent: false});
          } else {
            this.dateRangeControl.setValue(null, { emitEvent: false});
          }
        });
    }

    this.valueChangesOf(this.dateRangeControl)
      .pipe(
        takeUntil(this.destroyed$)
      )
      .subscribe(value => {
        if (value && Array.isArray(value) && value.length === 2) {
          const [startDate, endDate] = value;
          this.control.setValue([startOfDay(startDate), endOfDay(endDate)]);
        } else {
          this.control.setValue(null);
        }

        if (this.changeValue) {
          this.changeValue.emit();
        }
      })
  }

  ngOnDestroy(): void {

  }

  valueChangesOf(control: FormControl) {
    return control.valueChanges.pipe(
      startWith<any, any>(control.value)
    );
  }

  disabledDate = (date: Date) => {
    if (!date) {
      return false;
    }

    return !(
      date <= endOfToday()
    );
  };

  private buildPresetRanges() {
    const startToday = startOfToday();
    const endToday = endOfToday();

    return this.transloco.langChanges$.pipe(
      switchMap(lang => this.transloco.selectTranslation(lang)),
      map(translations => ({
        [translations['today']]: [startToday, endToday],
        [translations['yesterday']]: [startOfYesterday(), endOfYesterday()],
        [translations['7_days_ago']]: [subDays(startToday, 6), endToday],
        [translations['this_month']]: [startOfMonth(startToday), endOfMonth(startToday)],
        [translations['30_days_ago']]: [subDays(startToday, 29), endToday]
      }))
    );
  }

}
