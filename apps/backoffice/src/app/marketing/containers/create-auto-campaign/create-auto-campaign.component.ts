import { Component, OnDestroy, OnInit } from '@angular/core';
import { CAMPAIGN_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-create-auto-campaign',
  templateUrl: './create-auto-campaign.component.html',
  styleUrls: ['./create-auto-campaign.component.scss']
})
export class CreateAutoCampaignComponent implements OnInit, OnDestroy {

  type = CAMPAIGN_TYPES.AUTO;

  constructor(
    private headerService: HeaderService
  ) { }

  ngOnInit() {
    this.headerService.title = 'marketing.auto_campaign';
  }

  ngOnDestroy() {
    this.headerService.title = ''
  }

}
