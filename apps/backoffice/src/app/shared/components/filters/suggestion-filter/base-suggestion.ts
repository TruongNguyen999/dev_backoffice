import { InjectionToken } from '@angular/core';
import { ITagRequest } from '@bepos/models-v1';
import { Observable } from 'rxjs';

export interface ISuggestionDirective {
  getOptions: (body: ITagRequest, pendingValues?: any[]) => Observable<any>;
  toOption?: (response: any) => any;
  getByIds?: (ids: string[]) => Observable<{ value: string, label: string }[]>;
}

export const SuggestionDirective = new InjectionToken('SuggestionDirective');
