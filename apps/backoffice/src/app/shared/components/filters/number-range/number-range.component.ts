import { Component, forwardRef, Input, OnDestroy, OnInit, Optional } from '@angular/core';
import { ControlContainer, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';
import { combineLatest, Subject } from 'rxjs';
import { filter, skip, startWith, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-number-range',
  templateUrl: './number-range.component.html',
  styleUrls: ['./number-range.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberRangeComponent),
      multi: true
    }
  ]
})
export class NumberRangeComponent extends BaseControlValueAccessor implements OnInit, OnDestroy {

  @Input() label = 'number';

  @Input() minPlaceholder = 'number_from';
  @Input() maxPlaceholder = 'number_to';

  minControl = new FormControl();
  maxControl = new FormControl();

  private destroyed$ = new Subject();

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    if (this.control) {
      this.valueChangesOf(this.control).pipe(
        filter(value =>
          value && Array.isArray(value) && value.length === 2
        ),
        takeUntil(this.destroyed$)
      ).subscribe(([min, max]) => {
        if (this.minControl.value === min
          && this.maxControl.value === max) {
          return;
        }

        this.minControl.setValue(min, { emitEvent: false });
        this.maxControl.setValue(max, { emitEvent: false });
      });
    }

    combineLatest([
      this.valueChangesOf(this.minControl),
      this.valueChangesOf(this.maxControl)
    ]).pipe(skip(1))
      .subscribe(([min, max]) => {
        this.control.setValue([min || null, max || null])
      });

  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  valueChangesOf(control: FormControl) {
    return control.valueChanges.pipe(
      startWith<any, any>(control.value)
    );
  }

}
