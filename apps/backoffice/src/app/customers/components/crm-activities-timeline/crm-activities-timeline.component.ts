import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ACTIVITY_TYPES, ICrmActivity } from '@bepos/models-v1';
import { CrmService } from '@bo/core/services/data';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-crm-activities-timeline',
  templateUrl: './crm-activities-timeline.component.html',
  styleUrls: ['./crm-activities-timeline.component.scss'],
})
export class CrmActivitiesTimelineComponent implements OnInit, OnDestroy {

  @Input()
  get customer(): CustomerVM {
    return this._customer;
  }

  set customer(value: CustomerVM) {
    this._customer = value;
  }

  private _customer: CustomerVM;

  private destroyed$ = new Subject();

  isLoading = false;
  activities: ICrmActivity[] = [];
  currentActivity: ICrmActivity;

  visibleEditModal = false;

  get callActivities() {
    return this.activities.filter(a => a.type === ACTIVITY_TYPES.CALL);
  }

  get emailActivities() {
    return this.activities.filter(a => a.type === ACTIVITY_TYPES.EMAIL);
  }

  get meetingActivities() {
    return this.activities.filter(a => a.type === ACTIVITY_TYPES.MEETING);
  }

  get todoActivities() {
    return this.activities.filter(a => a.type === ACTIVITY_TYPES.TODO);
  }

  get socialActivities() {
    return this.activities.filter(a => a.type === ACTIVITY_TYPES.SOCIAL);
  }

  constructor(
    private crmService: CrmService,
  ) {
  }

  ngOnInit() {
    this.getActivities();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getActivities() {
    this.isLoading = true;
    this.crmService.getCustomerCareActivities({
      customers: [this.customer.id],
      search_text: '',
      next_actions: null,
      size: 100_000,
      outcomes: null,
      sites: null,
      types: null,
      from: null,
      to: null,
      page: 1
    })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.isLoading = false),
      )
      .subscribe(({ rows }) => {
        this.activities = rows.map(row => ({
          ...row,
          actual_date_time: new Date(+row.actual_date_time),
        }));
      });
  }

  onOpenEditModal(activity: ICrmActivity) {
    this.visibleEditModal = true;
    this.currentActivity = activity;
  }

}
