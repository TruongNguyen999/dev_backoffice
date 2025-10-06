import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface ISelectDirective {
  options$: Observable<{ key: string, label: string }[]>;
  getByIds?: (id: string[]) => Observable<{ key: string, label: string }[]>;
}

export const SelectDirective = new InjectionToken('SelectDirective');
