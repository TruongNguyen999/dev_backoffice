import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BOOKING_STATUS } from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data';
import {
  EventRenderedArgs,
  EventSettingsModel,
  GroupModel,
  NavigatingEventArgs,
  PopupOpenEventArgs,
  ScheduleComponent
} from '@syncfusion/ej2-angular-schedule';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-schedule-dashboard-calendar',
  templateUrl: './schedule-dashboard-calendar.component.html',
  styleUrls: ['./schedule-dashboard-calendar.component.scss']
})
export class ScheduleDashboardCalendarComponent implements OnInit {
  BOOKING_STATUS = BOOKING_STATUS;

  @Input() isLoading = false;
  @Input() selectedDate = new Date();
  @Input() eventSettings: EventSettingsModel = {};
  @Input() employeeResources = [];
  @Input() filterForm: FormGroup;
  @Input() availableToBook = false;

  @Output() navigating = new EventEmitter();
  @Output() created = new EventEmitter();
  @Output() reloadData = new EventEmitter();

  @ViewChild('scheduleCmp', { static: true, }) scheduleCmp: ScheduleComponent;

  group: GroupModel = {
    enableCompactView: true,
    resources: ['Employee']
  };

  constructor(
    private scheduleService: ScheduleService
  ) { }

  ngOnInit() {
  }

  get siteId() {
    return this.filterForm.getRawValue().sites
  }

  onNavigatingSchedule($event: NavigatingEventArgs) {
    this.navigating.emit($event);
  }

  onEventRenderSchedule(args: EventRenderedArgs) {
    if (args.element) {
      const element = args.element.querySelector('.e-appointment') || args.element;
      (element as any).style.backgroundColor = args.data.BackgroundColor;
      (element as any).style.borderLeft = `3px solid ${args.data.Color}`;
    }
  }

  onPopUpOpenSchedule(args: PopupOpenEventArgs) {
    if (args.type === 'Editor') {
      args.cancel = true;
    } else if (args.type === 'QuickInfo') {
      args.cancel = !this.availableToBook;
    }
  }

  onCreatedSchedule() {
    this.created.emit();
  }

  onSetAccepted(id: string) {
    this.scheduleService.setScheduleToAccepted({ id })
      .pipe(
        finalize(() => this.reloadData.emit())
      )
      .subscribe(() => {})
  }

  onSetNoShow(id: string) {
    this.scheduleService.setScheduleToNoShow({ id })
      .pipe(
        finalize(() => this.reloadData.emit())
      )
      .subscribe(() => {})
  }
}
