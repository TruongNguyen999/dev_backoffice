import { Injectable } from '@angular/core';
import { Language } from '@bo/core/constants/languages';
import { TranslocoService } from '@ngneat/transloco';
import { format as _format } from 'date-fns';
import { enUS, vi } from 'date-fns/locale';
import { startWith } from 'rxjs/operators';

const locales = {
  [Language.English]: enUS,
  [Language.Vietnamese]: vi,
};

@Injectable({
  providedIn: 'root'
})
export class DateFns {
  private lang: Language;

  constructor(
    transloco: TranslocoService,
  ) {
    transloco.langChanges$.pipe(
      startWith(transloco.getActiveLang()),
    ).subscribe((lang: Language) => this.lang = lang);
  }

  getLocale(lang) {
    return locales[lang];
  }

  format(
    date: Date | number,
    format: string,
  ) {
    return _format(date, format, {
      locale: locales[this.lang],
    });
  }

}
