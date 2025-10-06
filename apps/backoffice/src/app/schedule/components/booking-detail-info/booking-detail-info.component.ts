import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IBooking, TAG_GROUPS } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';

@Component({
  selector: 'be-booking-detail-info',
  templateUrl: './booking-detail-info.component.html',
  styleUrls: ['./booking-detail-info.component.scss']
})
export class BookingDetailInfoComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() booking: IBooking;

  tagsGroup: TAG_GROUPS[] = [ TAG_GROUPS.BOOKING ];
  created_by = '';

  constructor(
    private appContext: AppContext
  ) { }

  ngOnInit() {
    this.appContext.user$.subscribe((user) => {
      this.created_by = user.name;
    })
  }
}
