import { Pipe, PipeTransform } from '@angular/core';
import { Language } from '@bo/core/constants/languages';
import { DateFns } from '@bo/core/services/date-fns.service';
import { format } from 'date-fns';
import { enUS, vi } from 'date-fns/locale';

const locales = {
  [Language.English]: enUS,
  [Language.Vietnamese]: vi,
};

@Pipe({
  name: 'formatDate'
})
export class FormatDatePipe implements PipeTransform {

  constructor(
  ) { }

  transform(value: any, formatString: string, lang): any {
    return format(new Date(value), formatString, {
      locale: locales[lang],
    });
  }

}
