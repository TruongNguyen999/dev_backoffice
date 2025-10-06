import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StaffService } from '@bo/core/services/data/staff.service';
import { apiDateFormat } from '@bo/staff/constants/date';
import { TranslocoService } from '@ngneat/transloco';
import { addMinutes, format, getHours, startOfDay } from 'date-fns';
import { getMinutes } from 'date-fns/esm';
import { ISelectedWorkingCell } from 'libs/models-v1/src/lib/staff';
import { cloneDeep, inRange } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-generate-time-shift-form',
  templateUrl: './generate-time-shift-form.component.html',
  styleUrls: ['./generate-time-shift-form.component.scss'],
})
export class GenerateTimeShiftFormComponent implements OnInit, OnChanges {
  @Input() isVisible = false;
  @Input() selectedCell: ISelectedWorkingCell | null = null;

  @Output() onCancel = new EventEmitter();
  @Output() onSubmitCompleted = new EventEmitter();

  formControl: FormGroup;
  isLoading = false;

  defaultTimeShiftValue = this.fb.group({
    startAt: null,
    endAt: null,
  }, {
    validators: this.compareTimeValue,
  });

  compareTimeValue(c: AbstractControl) {
    const v = c.value;
    return (v.endAt > v.startAt) ? null : {
      endtimesmaller: true,
    };
  }

  get timeShifts() {
    return this.formControl.get('timeShifts') as FormArray;
  }

  get endDate() {
    return this.formControl.get('endDate') as FormControl;
  }

  get allowDuplicate() {
    return this.formControl.get('allowDuplicate') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private staffService: StaffService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.formControl = this.fb.group({
      endDate: this.selectedCell
        ? new Date(this.selectedCell.date).getTime()
        : null,
      timeShifts: this.fb.array(
        [cloneDeep(this.defaultTimeShiftValue)],
        [Validators.required, this.checkTimeShiftsCrossed],
      ),
      allowDuplicate: false,
    });
  }

  checkTimeShiftsCrossed = (c: AbstractControl) => {
    const timeShifts = c.value;
    let error = null;
    timeShifts.forEach((t, i1) => {
      const found = timeShifts.some((item, i2) => {
          if (i1 === i2) return false;
          if (!(t.startAt && t.endAt && item.startAt && item.endAt)) return false;

          return inRange(this.convertDateToMinutes(t.startAt), this.convertDateToMinutes(item.startAt), this.convertDateToMinutes(item.endAt)) ||
            inRange(this.convertDateToMinutes(t.endAt), this.convertDateToMinutes(item.startAt), this.convertDateToMinutes(item.endAt));
        },
      );

      if (found) error = { timeshiftscrossed: true };
    });

    return error;
  };

  ngOnChanges(changes: SimpleChanges) {
    if ('selectedCell' in changes) {
      if (this.formControl) {
        this.endDate.patchValue(new Date(this.selectedCell.date).getTime());
        this.timeShifts.clear();

        if (this.selectedCell && this.selectedCell.shifts) {
          this.selectedCell.shifts.forEach(i => {
            this.timeShifts.push(
              this.fb.group({
                startAt: addMinutes(startOfDay(new Date()), i.start_at),
                endAt: addMinutes(startOfDay(new Date()), i.end_at),
              }),
            );
          });
        } else {
          this.timeShifts.push(this.defaultTimeShiftValue);
        }
      }
    }
  }

  onSubmit() {
    const valid = this.formControl.valid;
    this.formControl.markAllAsTouched();

    if (!valid) return;

    this.isLoading = true;
    const formValue = this.formControl.value;

    this.staffService
      .generateWorkingHour({
        employee_id: this.selectedCell.employeeId,
        site_id: this.selectedCell.siteId,
        start_date: format(new Date(this.selectedCell.date), apiDateFormat),
        end_date: format(new Date(formValue.allowDuplicate ? formValue.endDate : this.selectedCell.date), apiDateFormat),
        shifts: formValue.timeShifts.map(i => ({
          start_at: this.convertDateToMinutes(i.startAt),
          end_at: this.convertDateToMinutes(i.endAt),
        })),
      })
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe(
        () => {
          this.message.success(this.transloco.translate('update_success'));
          this.onSubmitCompleted.emit();
        },
        () => {
          this.message.error(this.transloco.translate('update_failed'));
        },
      );
  }

  convertDateToMinutes(date: Date) {
    if (!date) return 0;
    return getHours(new Date(date)) * 60 + getMinutes(new Date(date));
  }
}
