import { Pipe, PipeTransform } from '@angular/core';
import { DateFns } from '@bo/core/services/date-fns.service';
import { isValid } from 'date-fns';

@Pipe({
  name: 'i18nDate',
  pure: false,
})
export class I18nDatePipe implements PipeTransform {

  constructor(
    private dateFns: DateFns,
  ) {
  }

  transform(value: Date | number | string, format = 'P'): string {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      if (!isNaN(+value)) {
        value = +value;
      } else if (isValid(new Date(value))) {
        value = new Date(value);
      } else {
        return '';
      }
    }
    return this.dateFns.format(value, format);
  }

}
