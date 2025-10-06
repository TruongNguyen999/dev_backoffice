import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Inject, LOCALE_ID, OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { DateFns } from '@bo/core/services/date-fns.service';
import { TranslocoService } from '@ngneat/transloco';
import { format as _format, isToday, isValid, isYesterday, toDate } from 'date-fns';
import { isNumber } from 'lodash-es';
import { forkJoin, of, Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Pipe({
  name: 'formatDistance',
  pure: false,
})
export class FormatDistancePipe implements PipeTransform, OnDestroy {

  translations: { [p: string]: string };

  private locale: any;
  private datePipe: DatePipe;

  private destroyed$ = new Subject();

  constructor(
    private transloco: TranslocoService,
    private cd: ChangeDetectorRef,
    private dateFns: DateFns,
    @Inject(LOCALE_ID) locale: string,
  ) {
    this.locale = locale;
    this.datePipe = new DatePipe(locale);

    this.transloco.langChanges$.pipe(
      switchMap(lang => forkJoin([
        this.transloco.selectTranslation(lang),
        of(lang)
      ]))
    ).subscribe(([translations, currentLanguage]) => {
      this.translations = translations;
      this.locale = this.dateFns.getLocale(currentLanguage);

      this.cd.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.unsubscribe();
  }

  transform(value: Date | number, withTime = true): any {
    let date: Date = value as any;
    if (isNumber(value)) {
      date = toDate(value);
    }

    if (!isValid(date)) {
      return '';
    }

    const timeString = this.format(date, 'hh:mm a');
    if (isToday(date)) {
      const todayString = this.t('today');
      return [
        todayString,
        withTime ? timeString : '',
      ].join(' ').trim();
    }

    if (isYesterday(date)) {
      const yesterdayString = this.t('yesterday');
      return [
        yesterdayString,
        withTime ? timeString : '',
      ].join(' ').trim();
    }

    return this.format(date, 'd MMM hh:mm a');
  }

  private t(key) {
    return this.translations[key] || '';
  }

  private format(value: Date, format: string) {
    return _format(value, format);
  }

}
