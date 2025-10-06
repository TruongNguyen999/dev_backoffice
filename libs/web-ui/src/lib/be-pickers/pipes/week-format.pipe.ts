import { Pipe, PipeTransform } from '@angular/core';
import { endOfWeek, format, startOfWeek } from 'date-fns';

@Pipe({
  name: 'weekFormat'
})
export class WeekFormatPipe implements PipeTransform {

  transform(date: Date): string {
    if (!date) return '';

    return `${format(startOfWeek(date), 'd/M')} - ${format(endOfWeek(date), 'd/M')}, yyyy`;
  }

}
