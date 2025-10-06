import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import {
  CAMPAIGN_TYPES,
  CHANNELS,
  MARKETING_CAMPAIGN_TYPES,
  TRIGGER_OPTIONS,
} from '@bepos/models-v1';
import { ConnectService } from '@bo/core/services/data/connect.service';
import { ImageService } from '@bo/core/services/image.service';
import { boolToNumber } from '@bo/shared/utils/converter';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { differenceInDays } from 'date-fns';
import { maxBy } from 'lodash-es';

@Component({
  selector: 'be-channel-create-campaign',
  templateUrl: './channel-create-campaign.component.html',
  styleUrls: ['./channel-create-campaign.component.scss'],
})
export class ChannelCreateCampaignComponent implements OnInit {
  CHANNELS = CHANNELS;
  connectZalo = [];
  // connectFb = [];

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

  get sms_enabled() {
    return this.formGroup.get('sms_enabled') as FormControl;
  }

  get sms_content() {
    return this.formGroup.get('sms_content') as FormControl;
  }

  get zalo_enabled() {
    return this.formGroup.get('zalo_enabled') as FormControl;
  }

  get zalo_content() {
    return this.formGroup.get('zalo_content') as FormControl;
  }

  get campaign_type() {
    return this.formGroup.get('campaign_type') as FormControl;
  }

  get trigger_for() {
    return this.formGroup.get('trigger_for') as FormControl;
  }

  get zalo_template() {
    return this.formGroup.get('zalo_template') as FormControl;
  }

  get channel() {
    return this.formGroup.get('channel') as FormControl;
  }

  get disabledZalo() {
    return (
      (this.campaign_type.value &&
        this.campaign_type.value !== MARKETING_CAMPAIGN_TYPES.CUSTOM) ||
      (this.trigger_for.value &&
        this.trigger_for.value === TRIGGER_OPTIONS.BIRTHDAY)
    );
  }

  editorConfig = {
    height: 400,
    base_url: '/tinymce',
    suffix: '.min',
    plugins: 'paste image link table wordcount imagetools emoticons',
    menubar: 'file edit view insert format tools',
    image_uploadtab: true,
    images_upload_handler: async (data, success, failure) => {
      const response = await this.imageService.uploadImage(data.blob());
      if (response.err) {
        failure(response.err);
      } else {
        success(response.url);
      }
    },
    images_upload_url: '',
  };

  emailContentEditorId = 'email_content';
  @ViewChild('emailContentEditor', { static: true })
  emailContentEditor: EditorComponent;

  isInit = false;

  constructor(
    private fb: FormBuilder,
    public imageService: ImageService,
    private connectService: ConnectService,
  ) {}

  ngAfterViewInit() {
    this.isInit = true;
  }

  ngOnInit() {
    this.getConnectList();
  }

  onZaloTemplateChange(template) {
    this.formGroup.patchValue({
      zalo_template: template,
    });
  }

  getDisabledZaloTemplate = option => {
    if (!this.trigger_for.value) return true;
    const allTriggerParams = ['customer_name', 'site_name'];
    const saleCompletedTriggerParams = [
      'order_status',
      'total',
      'sale_date',
      'sale_no',
    ];
    const appointmentTriggerParams = [
      'booking_date',
      'booking_no',
      'booking_status',
    ];
    const manualCampaignParams = ['customer_name'];
    const getParams = () => {
      if (this.campaign_type.value === CAMPAIGN_TYPES.MANUAL)
        return manualCampaignParams;
      if (this.trigger_for.value === TRIGGER_OPTIONS.SALE_COMPLETED) {
        return [...saleCompletedTriggerParams, ...allTriggerParams];
      }

      if (
        [
          TRIGGER_OPTIONS.CONFIRM_APPOINTMENT,
          TRIGGER_OPTIONS.NEW_APPOINTMENT,
        ].includes(this.trigger_for.value)
      ) {
        return [...appointmentTriggerParams, ...allTriggerParams];
      }

      return allTriggerParams;
    };

    const params = getParams();
    return !(option.listParams || []).every(p => params.includes(p.name));
  };

  getConnectList() {
    this.connectService.getConnectList().subscribe(res => {
      for (const key in res) {
        if (Object.prototype.hasOwnProperty.call(res, key)) {
          const element = res[key];
          if (element.type === 'zalo') {
            this.connectZalo.push(element);
          }
        }
      }
    });
  }

  getLastConnect(connects) {
    const result = maxBy(connects, 'active_time');
    return result;
  }

  countExpireTime() {
    let expireTimeZalo =
      365 -
      differenceInDays(
        new Date(),
        new Date(this.getLastConnect(this.connectZalo)['active_time']),
      );
    return expireTimeZalo;
  }
}
