import { Component, forwardRef, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-switch-filter',
  templateUrl: './switch-filter.component.html',
  styleUrls: ['./switch-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SwitchFilterComponent),
      multi: true
    }
  ],
})
export class SwitchFilterComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label? = '';

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }
}
