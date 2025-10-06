import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Language } from '@bo/core/constants/languages';
import { AppContext } from '@bo/core/services/app-context.service';
import { TranslocoService } from '@ngneat/transloco';
import { add, endOfWeek, isFuture, isPast, startOfWeek, sub } from 'date-fns';
import { ISelectedWorkingCell } from 'libs/models-v1/src/lib/staff';
import { NzMessageService } from 'ng-zorro-antd';
import { startWith } from 'rxjs/operators';

@Component({
  selector: 'be-working-hours-calendar',
  templateUrl: './working-hours-calendar.component.html',
  styleUrls: ['./working-hours-calendar.component.scss'],
})
export class WorkingHoursCalendarComponent implements OnInit {

  @Input() isLoading: boolean;
  @Input() selectedSiteId: string;
  @Input() numberOfEmployees: string;
  @Input() columns = [];

  @Input() set dataSet(value) {
    this._dataSet = (value || []).map((i: any) => ({
      ...i,
      ...i.working_hours.reduce((acc, cur) => {
        acc[cur.date] = cur;
        return acc;
      }, {}),
    }));
  }

  get dataSet() {
    return this._dataSet;
  }

  _dataSet = [];

  @Output() onPageIndexChange = new EventEmitter<number>();
  @Output() onAdjustWeek = new EventEmitter<{ start: Date, end: Date }>();

  isVisibleTimeShiftForm = false;
  selectedCell: ISelectedWorkingCell | null = null;
  lang;
  calendarStartFromSunday = false;

  constructor(
    private message: NzMessageService,
    private transloco: TranslocoService,
    private appContext: AppContext,
  ) {
  }

  onGenerateTimeShift(selectedCell: ISelectedWorkingCell) {
    if (isPast(selectedCell.date)) {
      this.message.error(this.transloco.translate('error.cant_edit_time_shift_in_past'));
      return;
    }

    this.selectedCell = selectedCell;
    this.isVisibleTimeShiftForm = true;
  }

  onCancelGenerateTimeShift() {
    this.isVisibleTimeShiftForm = false;
  }

  onGenerateTimeShiftCompleted() {
    this.onCancelGenerateTimeShift();
    this.onAdjustWeek.emit({
      start: this.columns[0].date,
      end: this.columns[this.columns.length - 1].date,
    });
  }

  ngOnInit() {
    this.transloco.langChanges$.pipe(
      startWith(this.transloco.getActiveLang()),
    ).subscribe((lang: Language) => {
      this.lang = lang;
    });

    this.appContext.companySettings$.subscribe(setting => {
      console.log('WorkingHoursCalendarComponent CompanySettings setting=',setting);
      if(setting){
        this.calendarStartFromSunday = setting.calendar_first_day_is_sunday;
      }
    });
  }

  goToNextWeek() {
    const dayInNextWeek = add(this.columns[this.columns.length - 1].date, { weeks: 1 });
    const start = startOfWeek(dayInNextWeek, {
      weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
    });
    const end = endOfWeek(dayInNextWeek, {
      weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
    });
    this.onAdjustWeek.emit({ start, end });
  }

  goToPreviousWeek() {
    const dayInPreviousWeek = sub(this.columns[this.columns.length - 1].date, { weeks: 1 });
    const start = startOfWeek(dayInPreviousWeek, {
      weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
    });
    const end = endOfWeek(dayInPreviousWeek, {
      weekStartsOn: this.calendarStartFromSunday ? 0 : 1,
    });
    this.onAdjustWeek.emit({ start, end });
  }

  trackColumnByKey(index: number, item) {
    return item.key;
  }

  isFutureDate(date) {
    return isFuture(new Date(date));
  }

}
