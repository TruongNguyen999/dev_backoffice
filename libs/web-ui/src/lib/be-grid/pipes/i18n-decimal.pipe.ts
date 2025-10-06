import { DecimalPipe } from '@angular/common';
import { Inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';
import { getLocale } from './utils';

@Pipe({
  name: 'i18nDecimal',
  pure: false,
})
export class I18nDecimalPipe extends DecimalPipe implements PipeTransform {
  cacheParams: string;
  cachedResult: string;

  private locale: string;

  constructor(
    @Inject(LOCALE_ID) _locale: string,
    private transloco: TranslocoService,
    private appContext: AppContext,
  ) {
    super(_locale);

    this.appContext.user$.subscribe(user => {
      this.locale = getLocale(user.country_code);
    });

  }

  transform(value: any, digitsInfo?: string): string | null {
    const params = Array.from(arguments).concat([this.locale]).join(':');

    if (params === this.cacheParams) {
      return this.cachedResult;
    }

    this.cacheParams = params;

    return this.cachedResult = super.transform(
      value,
      digitsInfo,
      this.locale,
    );
  }

}
