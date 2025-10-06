import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageDataOptions, NzMessageService } from 'ng-zorro-antd';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  // success(arg0: string) {
  //   throw new Error('Method not implemented.');
  // }
  success(message: string, params?: any, option?: NzMessageDataOptions) {
    this.message.create(
      'success',
      this.transloco.translate(`${message}`, params),
      option,
    );
  }

  constructor(
    private transloco: TranslocoService,
    private message: NzMessageService,
  ) {
  }

  error(message: string, params?: any, option?: NzMessageDataOptions) {
    this.message.create(
      'error',
      this.transloco.translate(`${message}`, params),
      option,
    );
  }

}
