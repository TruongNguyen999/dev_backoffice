import { CurrencyPipe } from '@angular/common';
import { Inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';
import { LocaleService } from '../services/locale.service';
import { first } from 'rxjs/operators';

@Pipe({
  name: 'i18nCurrency',
  pure: false,
})
export class I18nCurrencyPipe extends CurrencyPipe implements PipeTransform {
  cacheParams: string;
  cachedResult: string;

  private currencyCode: string;

  constructor(
    @Inject(LOCALE_ID) _locale: string,
    private transloco: TranslocoService,
    private appContext: AppContext,
    private localeService: LocaleService,
  ) {
    super(_locale);

    this.appContext.user$.pipe(first()).subscribe(
      function(user) {
        this.currencyCode =
          user && user.currency_code ? user.currency_code : 'VND';
      }.bind(this),
    );
  }

  transform(value: number, digitsInfo?: string): string | null {
    const locale = this.localeService.currentLocale;
    const params = Array.from(arguments)
      .concat([this.currencyCode, locale])
      .join(':');

    if (params === this.cacheParams) {
      return this.cachedResult;
    }

    this.cacheParams = params;

    return (this.cachedResult = super.transform(
      value,
      this.currencyCode,
      'symbol',
      digitsInfo,
      locale,
    ));
  }
}
