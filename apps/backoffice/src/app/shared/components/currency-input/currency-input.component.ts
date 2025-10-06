import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, NgZone, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-currency-input',
  templateUrl: './currency-input.component.html',
  styleUrls: ['./currency-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: CurrencyInputComponent,
      multi: true,
    },
  ],
})
export class CurrencyInputComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label = '';
  @Input() placeHolder = '';

  isInitial = false;
  currencyCode = 'USD';

  constructor(
    @Optional() controlContainer: ControlContainer,
    private appContext: AppContext,
  ) {
    super(controlContainer);

    this.appContext.user$.subscribe((user) => {
      this.currencyCode = user.currency_code || 'VND';
      this.isInitial = true;
    });
  }

  ngOnInit() {
  }

  formatterCurrency = (value: number) => {
    if(!value) value = 0;
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.currencyCode,
    });

    return formatter.format(value);
  };

  parserCurrency = (value: string) => {
    if(!value) value = "0";
    return value.replace(/\D+/g, '');
  };
}
