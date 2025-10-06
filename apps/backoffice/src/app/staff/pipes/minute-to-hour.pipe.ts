import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'minuteToHour',
})
export class MinuteToHourPipe implements PipeTransform {

  transform(value: number): string {
    const hours = Math.floor(value / 60);
    const minutes = Math.floor(value % 60);

    return `${hours},${(minutes / 60 * 100)}`;
  }

}
