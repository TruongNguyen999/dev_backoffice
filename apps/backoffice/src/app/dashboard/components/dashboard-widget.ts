import { Injector, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WidgetContext } from '@bo/dashboard/models/contexts/widget-context';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { I18nDecimalPipe } from '@bo/shared/pipes/i18n-decimal.pipe';
import { TranslocoService } from '@ngneat/transloco';
import { identity } from 'lodash-es';

export abstract class DashboardWidget<C extends WidgetContext> {

  @Input() formGroup?: FormGroup | undefined;
  @Input() context: C;

  protected helpers: {
    formatDecimal: I18nDecimalPipe['transform'];
    formatCurrency: I18nCurrencyPipe['transform'];
    translate: TranslocoService['translate']
  };

  protected constructor(
    injector: Injector
  ) {
    const decimalPipe = injector.get(I18nDecimalPipe, null);
    const currencyPipe = injector.get(I18nCurrencyPipe, null);
    const transloco = injector.get(TranslocoService, null);

    this.helpers = {
      formatDecimal: decimalPipe ?
        decimalPipe.transform.bind(decimalPipe) : identity,
      formatCurrency: currencyPipe ?
        currencyPipe.transform.bind(currencyPipe) : identity,
      translate: transloco ?
        transloco.translate.bind(transloco) : identity
    };
  }

}
