import { Component, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-rating-groups',
  templateUrl: './rating-groups.component.html',
  styleUrls: ['./rating-groups.component.scss']
})
export class RatingGroupsComponent implements OnInit, OnDestroy {

  constructor(
    private headerService: HeaderService,
  ) { }

  ngOnInit() {
    this.headerService.title = 'rating.title';
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

}
