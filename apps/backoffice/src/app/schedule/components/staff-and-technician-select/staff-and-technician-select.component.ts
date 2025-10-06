import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IBookingItem, IReqBookableEmployees } from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data/schedule.service';
import { of, Subject } from 'rxjs';
import { concatMap, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-staff-and-technician-select',
  templateUrl: './staff-and-technician-select.component.html',
  styleUrls: ['./staff-and-technician-select.component.scss']
})
export class StaffAndTechnicianSelectComponent implements OnInit, OnDestroy {

  private isFirst = true;

  @Input() item: IBookingItem;
  @Input() set params(v: IReqBookableEmployees) {
    this._params = v;
    if (!this.isFirst) {
      if (this.formGroup) {
        this.formGroup.patchValue({
          employee_id: null,
          staff: null
        });
      }
      this.item.employee_id = null;
      this.item.staff = null;
    } else {
      this.isFirst = false;
    }
    this.doSearch$.next();
  }
  get params() {
    return this._params;
  }

  private _params: IReqBookableEmployees = {
    product_id: null,
    site_id: null,
    start_date: null
  };

  private doSearch$ = new Subject();
  private destroyed$ = new Subject<void>();

  options: any[] = [];

  formGroup: FormGroup;

  constructor(
    private fb: FormBuilder,
    private scheduleService: ScheduleService
  ) { }

  ngOnInit() {
    this.doSearch$.pipe(
      concatMap(() => this.getOptions()),
      takeUntil(this.destroyed$)
    ).subscribe(() => {});
    this.doSearch$.next();

    this.formGroup = this.fb.group({
      employee_id: this.item.employee_id,
      staff: [this.item.staff || []]
    });

    this.formGroup.valueChanges
      .pipe(
        takeUntil(this.destroyed$)
      )
      .subscribe(() => {
      const value = this.formGroup.getRawValue();
      this.item.employee_id = value.employee_id;
      this.item.staff = value.staff;
    })
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getOptions() {
    const { product_id, site_id, start_date } = this.params;
    if (product_id && site_id && start_date) {
      return this.scheduleService.getBookableEmployees(this.params)
        .pipe(
          takeUntil(this.destroyed$),
          switchMap((rows) => {
            this.options = rows;
            return of(null);
          })
        )

    }
    return of(null);
  }
}
