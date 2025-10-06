import { Inject, LOCALE_ID, Pipe, PipeTransform, QueryList } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { enUS, vi } from 'date-fns/locale';
import { startWith } from 'rxjs/operators';
import { ColComponent } from '../components/col/col.component';
import { REPORT_COLUMN_TYPES } from '../models/data-type';
import { I18nCurrencyPipe } from './i18n-currency.pipe';
import { I18nDatePipe } from './i18n-date.pipe';
import { I18nDecimalPipe } from './i18n-decimal.pipe';

enum Language {
  English = 'en',
  Vietnamese = 'vi',
}

const locales = {
  [Language.English]: enUS,
  [Language.Vietnamese]: vi,
};

@Pipe({
  name: 'transformGridData',
})
export class TransformGridDataPipe implements PipeTransform {
  private lang: Language;

  constructor(
    @Inject(LOCALE_ID) _locale: string,
    private transloco: TranslocoService,
    private i18nDecimalPipe: I18nDecimalPipe,
    private i18nCurrencyPipe: I18nCurrencyPipe,
    private i18nDatePipe: I18nDatePipe,
  ) {

    this.transloco.langChanges$
      .pipe(startWith(transloco.getActiveLang()))
      .subscribe((lang: Language) => (this.lang = lang));

  }

  transform(dataSet: any[], columns: QueryList<ColComponent>) {
    if (!dataSet) return [];

    return dataSet.map(item => {
      columns.forEach((col: ColComponent) => {
        const oldData = item[col.key];
        item[col.key] = this.getTextByType(oldData, col.type);
      });
      return item;
    });
  }

  capitalizeFirstLetter(data: string) {
    if (typeof data !== 'string') return data;
    return data.charAt(0).toUpperCase() + data.slice(1);
  }

  getTextByType(data, type: REPORT_COLUMN_TYPES) {
    switch (type) {
      case REPORT_COLUMN_TYPES.NUMBER:
        return +data;
      case REPORT_COLUMN_TYPES.DATETIME:
        return this.i18nDatePipe.transform(data, 'PPpp');
      case REPORT_COLUMN_TYPES.DATE:
        return this.i18nDatePipe.transform(data, 'pp');
      case REPORT_COLUMN_TYPES.PERCENT:
        return this.i18nDecimalPipe.transform(data) + '%';
      case REPORT_COLUMN_TYPES.CURRENCY:
        return this.i18nCurrencyPipe.transform(data);
      case REPORT_COLUMN_TYPES.ARRAY:
        return data ? data.map(d => this.capitalizeFirstLetter(d)).join(', ') : '';
      default:
        return this.capitalizeFirstLetter(data);
    }
  }
}
