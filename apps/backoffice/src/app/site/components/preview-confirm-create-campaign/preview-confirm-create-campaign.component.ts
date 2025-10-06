import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import {
  CAMPAIGN_TYPES,
  CHANNELS,
  DISCOUNT_TYPES,
  MARKETING_CAMPAIGN_TYPES,
} from '@bepos/models-v1';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-preview-confirm-create-campaign',
  templateUrl: './preview-confirm-create-campaign.component.html',
  styleUrls: ['./preview-confirm-create-campaign.component.scss'],
})
export class PreviewConfirmCreateCampaignComponent
  implements OnInit, OnDestroy {
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;
  CHANNELS = CHANNELS;
  MARKETING_CAMPAIGN_TYPES = MARKETING_CAMPAIGN_TYPES;

  @Input() formGroup: FormGroup;
  get email_enabled() {
    return this.formGroup.get('email_enabled') as FormControl;
  }
  get email_subject() {
    return this.formGroup.get('email_subject') as FormControl;
  }
  get email_content() {
    return this.formGroup.get('email_content') as FormControl;
  }
  get inapp_enabled() {
    return this.formGroup.get('inapp_enabled') as FormControl;
  }
  get inapp_message_title() {
    return this.formGroup.get('inapp_message_title') as FormControl;
  }
  get inapp_message_content() {
    return this.formGroup.get('inapp_message_content') as FormControl;
  }
  get name() {
    return this.formGroup.get('name') as FormControl;
  }
  get discount_for_sites() {
    return this.formGroup.get('discount_for_sites') as FormControl;
  }
  get campaign_type() {
    return this.formGroup.get('campaign_type') as FormControl;
  }
  get expiry_on_enabled() {
    return this.formGroup.get('expiry_on_enabled') as FormControl;
  }
  get expiry_on() {
    return this.formGroup.get('expiry_on') as FormControl;
  }
  get numOfCustomers() {
    return this.formGroup.get('numOfCustomers') as FormControl;
  }
  get trigger_for() {
    return this.formGroup.get('trigger_for') as FormControl;
  }
  get automation_expiry_on_enabled() {
    return this.formGroup.get('automation_expiry_on_enabled') as FormControl;
  }
  get automation_expiry_on() {
    return this.formGroup.get('automation_expiry_on') as FormControl;
  }
  get type() {
    return this.formGroup.get('type') as FormControl;
  }
  get created_at() {
    return this.formGroup.get('created_at') as FormControl;
  }
  get expiry_after_enabled() {
    return this.formGroup.get('expiry_after_enabled') as FormControl;
  }
  get expiry_after() {
    return this.formGroup.get('expiry_after') as FormControl;
  }
  get expiry_interval() {
    return this.formGroup.get('expiry_interval') as FormControl;
  }
  get discount_value() {
    return this.formGroup.get('discount_value') as FormControl;
  }
  get zalo_template() {
    return this.formGroup.get('zalo_template') as FormControl;
  }
  get channel() {
    return this.formGroup.get('channel') as FormControl;
  }
  get sms_content() {
    return this.formGroup.get('sms_content') as FormControl;
  }

  discountStr = '';
  pendingValue = [];

  private destroyed$ = new Subject<void>();

  constructor(private currencyPipe: I18nCurrencyPipe) {}

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  ngOnInit() {
    const {
      discount_value,
      discount_type,
      product_id,
      product_name,
    } = this.formGroup.getRawValue();
    this.discountStr =
      discount_type === DISCOUNT_TYPES.PERCENT
        ? `${discount_value} %`
        : this.currencyPipe.transform(discount_value);

    this.pendingValue = [
      {
        _id: product_id,
        _name: product_name,
      },
    ];
  }
}
