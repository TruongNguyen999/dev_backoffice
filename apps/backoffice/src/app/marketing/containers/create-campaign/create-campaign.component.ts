import { Component, OnDestroy, OnInit } from '@angular/core';
import { CAMPAIGN_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-create-campaign',
  templateUrl: './create-campaign.component.html',
  styleUrls: ['./create-campaign.component.scss'],
})
export class CreateCampaignComponent implements OnInit, OnDestroy {

  type = CAMPAIGN_TYPES.MANUAL;

  constructor(
    private headerService: HeaderService,
  ) {
  }

  ngOnInit() {
    this.headerService.title = 'marketing.manual_campaign';
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

}
