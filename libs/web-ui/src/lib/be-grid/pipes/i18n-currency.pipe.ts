import { CurrencyPipe } from '@angular/common';
import { Inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';
import { getLocale } from './utils';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';

@Pipe({
  name: 'i18nCurrency',
  pure: false,
})
export class I18nCurrencyPipe extends CurrencyPipe implements PipeTransform {

  cacheParams: string;
  cachedResult: string;

  private currencyCode: string;
  private locale: string;

  constructor(
    @Inject(LOCALE_ID) _locale: string,
    private transloco: TranslocoService,
    private appContext: AppContext,
  ) {
    super(_locale);

    this.appContext.user$.subscribe(user => {
      this.currencyCode = user.currency_code;
      this.locale = getLocale(user.country_code);
    });

  }

  transform(
    value: number,
    digitsInfo?: string
  ): string | null {
    const params = Array.from(arguments)
      .concat([this.currencyCode, this.locale])
      .join(':');

    if (params === this.cacheParams) {
      return this.cachedResult;
    }

    this.cacheParams = params;

    return this.cachedResult = super.transform(
      value,
      this.currencyCode,
      'symbol',
      digitsInfo,
      this.locale
    );
  }

}
