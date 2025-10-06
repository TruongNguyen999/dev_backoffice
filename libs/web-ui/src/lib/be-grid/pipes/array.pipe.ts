import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'array',
})
export class ArrayPipe implements PipeTransform {
  capitalizeFirstLetter(data: string) {
    if (typeof data !== 'string') return data;
    return data.charAt(0).toUpperCase() + data.slice(1);
  }

  transform(value: any[]): any {
    return (value || []).map(d => this.capitalizeFirstLetter(d)).join(', ');
  }
}
