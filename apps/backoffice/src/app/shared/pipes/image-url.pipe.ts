import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';

@Pipe({
  name: 'fullImageUrl',
})
export class FullImageUrlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    if (!environment.apiUrl) return value;

    // Nếu đã là full URL thì trả về luôn
    if (value.startsWith('http://') || value.startsWith('https://')) {
      return value;
    }

    const baseUrl = environment.apiUrl.replace(/\/+$/, ''); // Bỏ / ở cuối nếu có
    const imagePath = value.replace(/^\/+/, '');              // Bỏ / ở đầu nếu có

    return `${baseUrl}/${imagePath}`;
  }
}

