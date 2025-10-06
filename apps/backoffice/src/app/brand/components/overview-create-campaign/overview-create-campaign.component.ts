import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import {
  CAMPAIGN_TYPES,
  DISCOUNT_TYPES,
  MARKETING_CAMPAIGN_TYPES,
  TRIGGER_OPTIONS,
} from '@bepos/models-v1';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-overview-create-campaign',
  templateUrl: './overview-create-campaign.component.html',
  styleUrls: ['./overview-create-campaign.component.scss'],
})
export class OverviewCreateCampaignComponent implements OnInit, OnDestroy {
  DISCOUNT_TYPES = DISCOUNT_TYPES;
  MARKETING_CAMPAIGN_TYPES = MARKETING_CAMPAIGN_TYPES;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;
  TRIGGER_OPTIONS = TRIGGER_OPTIONS;

  pendingValue = [];

  @Input() formGroup: FormGroup;
  get discount_type() {
    return this.formGroup.get('discount_type') as FormControl;
  }
  get name() {
    return this.formGroup.get('name') as FormControl;
  }
  get campaign_type() {
    return this.formGroup.get('campaign_type') as FormControl;
  }
  get type() {
    return this.formGroup.get('type') as FormControl;
  }
  get trigger_for() {
    return this.formGroup.get('trigger_for') as FormControl;
  }

  private destroyed$ = new Subject<void>();

  constructor() {}

  ngOnInit() {
    const { product_id, product_name } = this.formGroup.getRawValue();

    if (product_id && product_name) {
      this.pendingValue = [
        {
          _id: product_id,
          _name: product_name,
        },
      ];
    }

    this.formGroup.valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(value => {
        if (value) {
          this.pendingValue = [
            {
              _id: value.product_id,
              _name: value.product_name,
            },
          ];
        }
      });
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
