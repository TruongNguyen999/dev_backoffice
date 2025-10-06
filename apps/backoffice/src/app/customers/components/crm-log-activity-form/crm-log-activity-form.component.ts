import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ACTIVITY_DURATIONS, ACTIVITY_OUT_COMES, ACTIVITY_TYPES, ICrmActivity } from '@bepos/models-v1';
import { IReqParamsCreateNextAction } from '@bo/core/models/crm';
import { CrmService } from '@bo/core/services/data';
import { CrmActivitiesTimelineComponent } from '@bo/customers/components/crm-activities-timeline/crm-activities-timeline.component';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-crm-log-activity-form',
  templateUrl: './crm-log-activity-form.component.html',
  styleUrls: ['./crm-log-activity-form.component.scss'],
})
export class CrmLogActivityFormComponent implements OnInit {
  ACTIVITY_TYPES = ACTIVITY_TYPES;

  @Input()
  get customer(): CustomerVM {
    return this._customer;
  }

  set customer(value: CustomerVM) {
    this._customer = value;
  }

  private _customer: CustomerVM;

  @Input() timeLine: CrmActivitiesTimelineComponent;

  @Input() set activity(v: ICrmActivity) {
    this._activity = v;
    if (v && this.activityForm) {
      this.activityForm.patchValue({
        id: v.id,
        type: v.type,
        actual_date_time: new Date(+v.actual_date_time),
        title: v.title,
        discussion: v.discussion,
        next_action: v.next_action,
        duration: v.duration,
        call_out: v.call_out,
        channel: v.channel,
      });
    }
  };

  get activity() {
    return this._activity;
  }

  @Output() done = new EventEmitter();

  private _activity: ICrmActivity;

  activityForm: FormGroup;

  get type() {
    return this.activityForm.get('type') as FormControl;
  }

  get title() {
    return this.activityForm.get('title') as FormControl;
  }

  visibleAddNextAction = false;
  visibleAddChannel = false;
  isLoading = false;

  pendingValueChannel = [];
  pendingValueNextAction = [];

  constructor(
    private fb: FormBuilder,
    private crmService: CrmService,
  ) {
  }

  ngOnInit() {
    this.createActivityForm();
  }

  createActivityForm() {
    this.activityForm = this.fb.group({
      id: null,
      type: [ACTIVITY_TYPES.CALL, Validators.required],
      actual_date_time: [new Date(), Validators.required],
      title: ['', Validators.required],
      discussion: '',
      next_action: null,
      duration: ACTIVITY_DURATIONS.LessThan15mins,
      call_out: ACTIVITY_OUT_COMES.None,
      channel: null,
    });
  }

  resetForm(type?: ACTIVITY_TYPES) {
    this.activityForm.patchValue({
      id: null,
      actual_date_time: new Date(),
      title: '',
      discussion: '',
      next_action: null,
      duration: ACTIVITY_DURATIONS.LessThan15mins,
      call_out: ACTIVITY_OUT_COMES.None,
      channel: null,
    });
    if (!type) {
      this.activityForm.patchValue({
        type: ACTIVITY_TYPES.CALL,
      });
    }
  }

  resetFormToCurrentActivity() {
    if (this.activity) {
      this.activityForm.patchValue({
        id: this.activity.id,
        type: this.activity.type,
        actual_date_time: new Date(+this.activity.actual_date_time),
        title: this.activity.title,
        discussion: this.activity.discussion,
        next_action: this.activity.next_action,
        duration: this.activity.duration,
        call_out: this.activity.call_out,
        channel: this.activity.channel,
      });
    }
  }

  onSubmit() {
    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
      return;
    }

    const params = this.activityForm.getRawValue();
    params.actual_date_time = (new Date(params.actual_date_time)).getTime();
    params.id = this.activity ? this.activity.id : null;

    this.isLoading = true;

    if(params.id) {
      this.crmService.updateCrmActivity({
        ...params,
        customer_id: this.customer.id,
      }).pipe(
        finalize(() => this.isLoading = false),
      )
        .subscribe(() => {
          this.resetForm();
          if (this.done) {
            this.done.emit();
          }
          if (this.timeLine) {
            this.timeLine.getActivities();
          }
        });
    } else {
      this.crmService.createCrmActivity({
        ...params,
        customer_id: this.customer.id,
      }).pipe(
        finalize(() => this.isLoading = false),
      )
        .subscribe(() => {
          this.resetForm();
          if (this.done) {
            this.done.emit();
          }
          if (this.timeLine) {
            this.timeLine.getActivities();
          }
        });
    }
  }

  onCancel() {
    if (!this.activity) {
      this.resetForm();
    } else {
      this.resetFormToCurrentActivity();
      if (this.done) {
        this.done.emit();
      }
    }
  }

  onDoneChannel(response: IReqParamsCreateNextAction) {
    this.pendingValueChannel = [
      ...this.pendingValueChannel,
      { ...response },
    ];
    this.activityForm.patchValue({
      channel: response.id,
    });
  }

  onDoneNextAction(response: IReqParamsCreateNextAction) {
    this.pendingValueNextAction = [
      ...this.pendingValueNextAction,
      { ...response },
    ];
    this.activityForm.patchValue({
      next_action: response.id,
    });
  }

}
