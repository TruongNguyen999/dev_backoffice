import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MarketingService } from '@bo/core/services/data';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-campaign-details',
  templateUrl: './campaign-details.component.html',
  styleUrls: ['./campaign-details.component.scss'],
})
export class CampaignDetailsComponent implements OnInit {

  isLoading = false;
  isClone = false;
  pendingValue: any;

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  constructor(
    private marketingService: MarketingService,
    private activatedRoute: ActivatedRoute,
  ) {
  }

  ngOnInit() {
    this.getCampaignDetails();
  }

  getCampaignDetails() {
    this.isLoading = true;
    this.marketingService.getPromotionDetails({ id: this.id })
      .pipe(
        finalize(() => this.isLoading = false),
      )
      .subscribe((data) => {
        this.pendingValue = { ...data, id: this.id };
        // if (
        //   this.pendingValue.status !== PROMOTION_STATUS.DRAFT
        // ) {
        //   this.router.navigateByUrl('/marketing/list');
        // }
      });

    this.activatedRoute.data.subscribe(data => {
      this.isClone = !!data.isClone;
    });
  }

}
