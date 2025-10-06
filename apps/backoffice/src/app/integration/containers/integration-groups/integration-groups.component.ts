import { Component, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-integration-groups',
  templateUrl: './integration-groups.component.html',
  styleUrls: ['./integration-groups.component.scss'],
})
export class IntegrationGroupsComponent implements OnInit, OnDestroy {

  constructor(
    private headerService: HeaderService,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'integration.menu_online';
  }

  ngOnDestroy(): void {
    this.headerService.title = '';
  }

}
