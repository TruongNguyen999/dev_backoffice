import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ACTIVITY_TYPES, ICrmActivity } from '@bepos/models-v1';
import { CrmService } from '@bo/core/services/data';
import { CrmActivitiesTimelineComponent } from '@bo/customers/components/crm-activities-timeline/crm-activities-timeline.component';

@Component({
  selector: 'be-crm-activities-timeline-item',
  templateUrl: './crm-activities-timeline-item.component.html',
  styleUrls: ['./crm-activities-timeline-item.component.scss']
})
export class CrmActivitiesTimelineItemComponent implements OnInit {
  ACTIVITY_TYPES = ACTIVITY_TYPES;

  @Input() activity: ICrmActivity = {};

  @Output() openEditModal = new EventEmitter<ICrmActivity>();

  @Input() timeLine: CrmActivitiesTimelineComponent;

  constructor(
    private crmService: CrmService
  ) { }

  ngOnInit() {

  }

  onOpenEditModal() {
    this.openEditModal.emit(this.activity);
  }

  onDelete() {
    this.crmService.deleteCrmActivity({
      id: this.activity.id,
    }).subscribe(() => {
      if (this.timeLine) {
        this.timeLine.getActivities();
      }
    });
  }
}
