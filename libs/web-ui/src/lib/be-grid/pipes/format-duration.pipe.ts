import { Pipe, PipeTransform } from '@angular/core';
import { isValid } from 'date-fns';

@Pipe({
  name: 'formatDuration',
})
export class FormatDurationPipe implements PipeTransform {

  transform(value: number | string): any {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      if (!isNaN(+value)) {
        value = +value;
      } else {
        return '';
      }
    }
    return this.msToTime(value);
  }

  msToTime(duration: number) {
    const minutes = Math.floor(duration / (1000 * 60) % 60);
    const hours = Math.floor(duration / (1000 * 60 * 60));

    const hoursInText = (hours < 10) ? '0' + hours.toString() : hours.toString();
    const minutesInText = (minutes < 10) ? '0' + minutes.toString() : minutes.toString();

    return `${hoursInText}:${minutesInText}`;
  }
}
