import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private localeSubject = new BehaviorSubject<string>(this.mapLangToLocale(this.transloco.getActiveLang()));
  locale$ = this.localeSubject.asObservable();

  constructor(private transloco: TranslocoService) {
    this.transloco.langChanges$.subscribe(lang => {
      this.localeSubject.next(this.mapLangToLocale(lang));
    });
  }

  get currentLocale(): string {
    return this.localeSubject.value;
  }

  private mapLangToLocale(lang: string): string {
    switch (lang) {
      case 'vi': return 'vi-VN';
      case 'en': return 'en-US';
      default: return 'vi-VN';
    }
  }

}
