import { Component, forwardRef, Input, OnDestroy, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'be-search-text-filter',
  templateUrl: './search-text-filter.component.html',
  styleUrls: ['./search-text-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchTextFilterComponent),
      multi: true,
    },
  ],
})
export class SearchTextFilterComponent extends BaseControlValueAccessor implements OnInit, OnDestroy {

  @Input() placeHolder = '';

  constructor(
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  ngOnDestroy(): void {
  }

}
