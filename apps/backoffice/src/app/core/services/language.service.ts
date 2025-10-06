import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { startWith } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  language$: Observable<string>;
  constructor(private trans: TranslocoService) {
    const activeLang = this.trans.getActiveLang();
    this.language$ = this.trans.langChanges$
      .pipe(startWith(activeLang));
  }
}
