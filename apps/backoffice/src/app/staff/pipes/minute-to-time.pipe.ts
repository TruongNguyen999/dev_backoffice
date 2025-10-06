import { Pipe, PipeTransform } from '@angular/core';
import { addMinutes, startOfDay, getMinutes } from 'date-fns';
import { getHours } from 'date-fns/esm';

@Pipe({
  name: 'minuteToTime'
})
export class MinuteToTimePipe implements PipeTransform {

  transform(value: any): any {
    const date = addMinutes(startOfDay(new Date()), value)
    const hours = getHours(date)
    const minutes = getMinutes(date)

    const hoursInText = (hours < 10) ? '0' + hours.toString() : hours.toString();
    const minutesInText = (minutes < 10) ? '0' + minutes.toString() : minutes.toString();
    return `${hoursInText}:${minutesInText}`;
  }

}
