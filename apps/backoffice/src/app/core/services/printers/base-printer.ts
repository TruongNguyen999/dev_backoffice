import { Injector } from '@angular/core';
import { DateFns } from '@bo/core/services/date-fns.service';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { TranslocoService } from '@ngneat/transloco';

export abstract class BasePrinter {
  private transloco: TranslocoService;
  private i18nCurrency: I18nCurrencyPipe;
  private dateFns: DateFns;

  protected constructor(injector: Injector) {
    this.transloco = injector.get(TranslocoService);
    this.i18nCurrency = injector.get(I18nCurrencyPipe);
    this.dateFns = injector.get(DateFns);
  }

  // Translate
  protected t(key: string) {
    return this.transloco.translate(key);
  }

  // Currency
  protected c(value: number | string) {
    return value ? this.i18nCurrency.transform(Number(value)) : '';
  }

  // Date to string
  protected d(value: Date | number | string): string {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      value = +value;
    }
    return this.dateFns.format(value, 'PPpp');
  }
}
