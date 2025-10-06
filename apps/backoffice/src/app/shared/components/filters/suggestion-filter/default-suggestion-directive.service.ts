import { Injectable } from '@angular/core';
import { ITagRequest } from '@bepos/models-v1';
import { of } from 'rxjs';
import { ISuggestionDirective } from './base-suggestion';

@Injectable()
export class DefaultSuggestionDirectiveService implements ISuggestionDirective {

  constructor() { }

  getOptions = (body: ITagRequest) => of([]);
}
