import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute, Params } from '@angular/router';
import {
  AUTO_CAMPAIGN_INTERVALS,
  CAMPAIGN_TYPES,
  CHANNELS,
  CREATE_CAMPAIGN_STEPS,
  DISCOUNT_TYPES,
  MARKETING_CAMPAIGN_TYPES,
  PROMOTION_STATUS,
  TARGET_TYPES,
  TRIGGER_OPTIONS,
} from '@bepos/models-v1';
import { StorageKey, StorageService } from '@bo/core/services';
import { MarketingService } from '@bo/core/services/data';
import { boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { combineLatest, Subject } from 'rxjs';
import { finalize, map, takeUntil } from 'rxjs/operators';
import { AppContext } from '@bo/core/services/app-context.service';
import { HttpParams } from '@angular/common/http';
import { NzModalRef } from 'ng-zorro-antd';

@Component({
  selector: 'be-base-create-campaign',
  templateUrl: './base-create-campaign.component.html',
  styleUrls: ['./base-create-campaign.component.scss'],
})
export class BaseCreateCampaignComponent
  implements OnInit, OnDestroy, OnChanges {
  CREATE_CAMPAIGN_STEPS = CREATE_CAMPAIGN_STEPS;
  PROMOTION_STATUS = PROMOTION_STATUS;
  CAMPAIGN_TYPES = CAMPAIGN_TYPES;

  @Input() type: CAMPAIGN_TYPES = CAMPAIGN_TYPES.MANUAL;
  @Input() pendingValue: any;

  currentStep = CREATE_CAMPAIGN_STEPS.OVERVIEW;

  @Input() isLoading = false;
  @Input() isClone = false;
  formGroup: FormGroup;

  get status() {
    return this.formGroup.get('status') as FormControl;
  }

  get product_id() {
    return this.formGroup.get('product_id') as FormControl;
  }

  get product_name() {
    return this.formGroup.get('product_name') as FormControl;
  }

  private destroyed$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private marketingService: MarketingService,
    private msg: NzMessageService,
    private transloco: TranslocoService,
    private router: Router,
    private storage: StorageService,
    private modalRef: NzModalRef,
    private message: NzMessageService,
  ) {}

  ngOnInit() {
    this.createFormGroup();
    this.watchProductIdChange();
  }

  ngOnChanges(changes: SimpleChanges) {
    if ('pendingValue' in changes) {
      this.patchPendingValue();
    }
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  watchProductIdChange() {
    combineLatest([
      this.storage.get(StorageKey.CacheOptions),
      this.product_id.valueChanges,
    ])
      .pipe(
        map(([cache, product_id]) => {
          return cache[product_id];
        }),
      )
      .subscribe(product_name => {
        this.product_name.patchValue(product_name);
      });
  }

  createFormGroup() {
    this.formGroup = this.fb.group({
      name: [null, Validators.required],
      campaign_type: [null, Validators.required],

      groups: [],

      created_at: new Date().getTime(),

      expiry_on_enabled: 0,
      expiry_on: new Date(),

      expiry_after_enabled: 0,
      expiry_after: 1,
      expiry_interval: AUTO_CAMPAIGN_INTERVALS.DAYS,

      product_id: null,
      product_name: null,

      discount_for_sites: [null, Validators.required],
      discount_type: DISCOUNT_TYPES.PERCENT,
      discount_value: 0,

      targeted_customers: null,

      // email_enabled: 1,
      email_subject: [null, Validators.maxLength(100)],
      email_content: [null, Validators.maxLength(3000)],
      email_parameters: null,

      // inapp_enabled: 0,
      inapp_message_title: [null, Validators.maxLength(100)],
      inapp_message_content: [null, Validators.maxLength(100)],

      // sms_enabled: 0,
      sms_content: [null, Validators.maxLength(500)],

      // zalo_enabled: 0,
      zalo_content: [null, Validators.maxLength(500)],
      zalo_template_id: null,
      zalo_template: null,

      fb_enabled: 0,
      fb_content: [null, Validators.maxLength(80)],

      target_type: TARGET_TYPES.CUSTOM,

      trigger_for: null,
      automation_expiry_on_enabled: 0,
      automation_expiry_on: null,

      status: PROMOTION_STATUS.DRAFT,
      type: this.type,

      criteria: {},
      numOfCustomers: 0,

      id: null,
      channel: CHANNELS.EMAIL,
      apply_for_customer: [false],
      customer_join: [[]], // mảng ID khách hàng
    });
  }

  patchPendingValue() {
    if (this.pendingValue) {
      if (!this.formGroup) return;

      const getChannel = () => {
        if (this.pendingValue.sms_enabled === 1) return CHANNELS.SMS;
        if (this.pendingValue.zalo_enabled === 1) return CHANNELS.ZALO;
        if (this.pendingValue.inapp_enabled === 1) return CHANNELS.IN_APP;
        if (this.pendingValue.email_enabled === 1) return CHANNELS.EMAIL;

        return CHANNELS.EMAIL;
      };

      this.formGroup.patchValue({
        name: this.pendingValue.name,
        campaign_type: this.pendingValue.campaign_type,

        created_at: this.pendingValue.created_at,

        expiry_on_enabled: !!this.pendingValue.expiry_on,
        expiry_on: this.pendingValue.expiry_on
          ? new Date(this.pendingValue.expiry_on)
          : null,

        expiry_after_enabled: !!this.pendingValue.expiry_after,
        expiry_after: this.pendingValue.expiry_after,
        expiry_interval: this.pendingValue.expiry_interval,

        product_id: this.pendingValue.product_id,
        product_name: this.pendingValue.product_name,

        discount_for_sites: this.pendingValue.discount_for_sites,
        discount_type: this.pendingValue.discount_type,
        discount_value: this.pendingValue.discount_value,

        // email_enabled: this.pendingValue.email_enabled,
        email_subject: this.pendingValue.email_subject,
        email_content: this.pendingValue.email_content,
        email_parameters: this.pendingValue.email_parameters,

        // inapp_enabled: this.pendingValue.inapp_enabled,
        inapp_message_title: this.pendingValue.inapp_message_title,
        inapp_message_content: this.pendingValue.inapp_message_content,

        // sms_enabled: this.pendingValue.sms_enabled,
        sms_content: this.pendingValue.sms_content,

        // zalo_enabled: this.pendingValue.zalo_enabled,
        zalo_content: this.pendingValue.zalo_content,
        zalo_template_id: this.pendingValue.zalo_template_id,

        fb_enabled: this.pendingValue.fb_enabled,
        fb_content: this.pendingValue.fb_content,

        trigger_for: this.pendingValue.trigger_for,
        automation_expiry_on_enabled: !!this.pendingValue.automation_expiry_on,
        automation_expiry_on: this.pendingValue.automation_expiry_on
          ? new Date(this.pendingValue.automation_expiry_on)
          : null,

        status: this.pendingValue.status,
        type: this.pendingValue.type,

        criteria: this.pendingValue.criteria,

        channel: getChannel(),

        id: this.pendingValue.id,
      });
      this.type = this.pendingValue.type;
    }
  }

  onNext() {
    const {
      criteria,
      numOfCustomers,
      // email_enabled,
      email_subject,
      email_content,
      // inapp_enabled,
      inapp_message_title,
      inapp_message_content,
      // sms_enabled,
      sms_content,
      // zalo_enabled,
      zalo_template_id,
      fb_enabled,
      fb_content,
      channel,
    } = this.formGroup.getRawValue();

    switch (this.currentStep) {
      case CREATE_CAMPAIGN_STEPS.OVERVIEW:
        if (this.formGroup.invalid) {
          this.formGroup.markAllAsTouched();
          break;
        }
        let isError = false;

        if (channel === CHANNELS.EMAIL && (!email_subject || !email_content)) {
          isError = true;
          this.msg.error(this.transloco.translate('marketing.email_invalid'));
        }
        if (
          channel === CHANNELS.IN_APP &&
          (!inapp_message_title || !inapp_message_content)
        ) {
          isError = true;
          this.msg.error(this.transloco.translate('marketing.inapp_invalid'));
        }

        if (channel === CHANNELS.SMS && !sms_content) {
          isError = true;
          this.msg.error(this.transloco.translate('marketing.sms_invalid'));
        }

        if (channel === CHANNELS.ZALO && !zalo_template_id) {
          isError = true;
          this.msg.error(this.transloco.translate('marketing.zalo_invalid'));
        }

        if (fb_enabled && !fb_content) {
          isError = true;
          this.msg.error(this.transloco.translate('marketing.fb_invalid'));
        }

        if (isError) {
          break;
        }

        this.product_id.disable();
        this.currentStep =
          this.type === CAMPAIGN_TYPES.MANUAL
            ? CREATE_CAMPAIGN_STEPS.TARGET
            : CREATE_CAMPAIGN_STEPS.PREVIEW;
        break;
      case CREATE_CAMPAIGN_STEPS.TARGET:
        if (!(criteria && numOfCustomers)) {
          this.msg.error(this.transloco.translate('marketing.no_customers'));
          break;
        }
        this.currentStep = CREATE_CAMPAIGN_STEPS.PREVIEW;
        break;
      case CREATE_CAMPAIGN_STEPS.PREVIEW:
        this.onSubmit();
        this.currentStep = CREATE_CAMPAIGN_STEPS.PREVIEW;
        break;
      default:
        break;
    }
  }

  onBack() {
    switch (this.currentStep) {
      case CREATE_CAMPAIGN_STEPS.OVERVIEW:
        this.router.navigateByUrl('/marketing/list');
        break;
      case CREATE_CAMPAIGN_STEPS.TARGET:
        this.currentStep = CREATE_CAMPAIGN_STEPS.OVERVIEW;
        break;

      case CREATE_CAMPAIGN_STEPS.PREVIEW:
        this.product_id.enable();
        this.currentStep =
          this.type === CAMPAIGN_TYPES.MANUAL
            ? CREATE_CAMPAIGN_STEPS.TARGET
            : CREATE_CAMPAIGN_STEPS.OVERVIEW;
        break;
      default:
        break;
    }
  }

  onSaveDraft() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.msg.error(this.transloco.translate('marketing.campaign_error'));
      return;
    }

    const {
      name,
      campaign_type,
      groups,
      created_at,
      expiry_on_enabled,
      expiry_on,
      expiry_after_enabled,
      expiry_after,
      expiry_interval,
      product_id,
      discount_for_sites,
      discount_type,
      discount_value,
      targeted_customers,
      // email_enabled,
      email_subject,
      email_content,
      email_parameters,
      // inapp_enabled,
      inapp_message_title,
      inapp_message_content,
      // sms_enabled,
      sms_content,
      // zalo_enabled,
      zalo_content,
      zalo_template_id,
      fb_enabled,
      fb_content,
      target_type,
      trigger_for,
      automation_expiry_on_enabled,
      automation_expiry_on,
      criteria,
      numOfCustomers,
      id,
      channel,
    } = this.formGroup.getRawValue();

    this.isLoading = true;

    const email_enabled = channel === CHANNELS.EMAIL;
    const inapp_enabled = channel === CHANNELS.IN_APP;
    const sms_enabled = channel === CHANNELS.SMS;
    const zalo_enabled = channel === CHANNELS.ZALO;
    const request = {
      name,
      type: this.type,
      expiry_on:
        this.type === CAMPAIGN_TYPES.MANUAL && expiry_on_enabled && expiry_on
          ? new Date(expiry_on).getTime()
          : 0,
      expiry_after:
        this.type === CAMPAIGN_TYPES.AUTO &&
        expiry_after_enabled &&
        expiry_after
          ? expiry_after
          : 0,
      expiry_interval:
        this.type === CAMPAIGN_TYPES.AUTO && expiry_after_enabled
          ? expiry_interval
          : null,
      discount_for_sites,
      discount_type:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE
          ? null
          : campaign_type === MARKETING_CAMPAIGN_TYPES.VOUCHER
          ? DISCOUNT_TYPES.AMOUNT
          : discount_type,
      discount_value:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE
          ? null
          : discount_value,
      product_id:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE ? product_id : null,
      trigger_for: this.type === CAMPAIGN_TYPES.AUTO ? trigger_for : null,
      automation_expiry_on:
        this.type === CAMPAIGN_TYPES.AUTO && automation_expiry_on_enabled
          ? new Date(automation_expiry_on).getTime()
          : 0,
      campaign_type,
      email_enabled: boolToNumber(email_enabled),
      email_subject: email_enabled ? email_subject : null,
      email_content: email_enabled ? email_content : null,
      inapp_enabled: boolToNumber(inapp_enabled),
      inapp_message_title: inapp_enabled ? inapp_message_title : null,
      inapp_message_content: inapp_enabled ? inapp_message_content : null,
      sms_enabled: boolToNumber(sms_enabled),
      sms_content: sms_enabled ? sms_content : null,
      zalo_enabled: boolToNumber(zalo_enabled),
      zalo_content: zalo_enabled ? zalo_content : null,
      zalo_template_id: zalo_enabled ? zalo_template_id : null,
      fb_enabled: boolToNumber(fb_enabled),
      fb_content: fb_enabled ? fb_content : null,
      created_at,
      // criteria: this.type === CAMPAIGN_TYPES.MANUAL ? criteria : { groups },
      status: PROMOTION_STATUS.DRAFT,
      id,
    };

    if (!id || this.isClone) {
      delete request.id;
    }

    this.marketingService
      .saveDraftPromotion(request)
      .pipe(
        finalize(() => (this.isLoading = false)),
        takeUntil(this.destroyed$),
      )
      .subscribe({
        next: value => {
          if (value.id) {
            this.router.navigate(['/marketing/detail', value.id]);
          }
        },
        error: err => {
          this.msg.error(err.message || err);
        },
      });
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const {
      name,
      campaign_type,
      groups,
      created_at,
      expiry_on_enabled,
      expiry_on,
      expiry_after_enabled,
      expiry_after,
      expiry_interval,
      product_id,
      discount_for_sites,
      discount_type,
      discount_value,
      targeted_customers,
      email_subject,
      email_content,
      inapp_message_title,
      inapp_message_content,
      sms_content,
      zalo_content,
      zalo_template_id,
      fb_enabled,
      fb_content,
      target_type,
      trigger_for,
      automation_expiry_on_enabled,
      automation_expiry_on,
      numOfCustomers,
      id,
      channel,
      apply_for_customer,
      customer_join,
    } = this.formGroup.getRawValue();

    let isError = false;
    const email_enabled = channel === CHANNELS.EMAIL;
    const inapp_enabled = channel === CHANNELS.IN_APP;
    const sms_enabled = channel === CHANNELS.SMS;
    const zalo_enabled = channel === CHANNELS.ZALO;

    if (email_enabled && (!email_subject || !email_content)) {
      isError = true;
      this.msg.error(this.transloco.translate('marketing.email_invalid'));
    }
    if (inapp_enabled && (!inapp_message_title || !inapp_message_content)) {
      isError = true;
      this.msg.error(this.transloco.translate('marketing.inapp_invalid'));
    }
    if (sms_enabled && !sms_content) {
      isError = true;
      this.msg.error(this.transloco.translate('marketing.sms_invalid'));
    }
    if (zalo_enabled && !zalo_template_id) {
      isError = true;
      this.msg.error(this.transloco.translate('marketing.zalo_invalid'));
    }
    if (fb_enabled && !fb_content) {
      isError = true;
      this.msg.error(this.transloco.translate('marketing.fb_invalid'));
    }

    if (isError) {
      return;
    }

    this.isLoading = true;

    // Xây dựng danh sách kênh truyền thông
    const channels = [];
    if (email_enabled) channels.push('Email');
    if (inapp_enabled) channels.push('In-app');
    if (sms_enabled) channels.push('SMS');
    if (zalo_enabled) channels.push('Zalo');

    // Xây dựng channel_contents
    const channel_contents = {
      ...(email_enabled && email_subject && email_content
        ? {
            Email: {
              subject: email_subject,
              content: email_content,
            },
          }
        : {}),
      ...(inapp_enabled && inapp_message_title && inapp_message_content
        ? {
            'In-app': {
              title: inapp_message_title,
              content: inapp_message_content,
            },
          }
        : {}),
      ...(sms_enabled && sms_content
        ? {
            SMS: {
              content: sms_content,
            },
          }
        : {}),
      ...(zalo_enabled && zalo_template_id && zalo_content
        ? {
            Zalo: {
              template_id: zalo_template_id,
              link: zalo_content,
            },
          }
        : {}),
    };

    const request = {
      // Thông tin cơ bản
      name,
      note: email_subject || '',

      // Loại chiến dịch: dựa trên CAMPAIGN_TYPES
      type: this.type === CAMPAIGN_TYPES.MANUAL ? 'manual' : 'auto',

      // Chi nhánh áp dụng
      available_at_all_sites:
        !discount_for_sites || discount_for_sites.length === 0,
      available_at_sites:
        Array.isArray(discount_for_sites) && discount_for_sites.length > 0
          ? discount_for_sites.map(site =>
              typeof site === 'object' ? String(site.id) : String(site),
            )
          : [],

      // Hết hạn sau
      expiry_after: expiry_after_enabled && expiry_after ? expiry_after : 0,
      expiry_interval: expiry_after_enabled ? expiry_interval : null,

      // Hết hạn vào
      expiry_on:
        this.type === CAMPAIGN_TYPES.MANUAL && expiry_on_enabled && expiry_on
          ? new Date(expiry_on).getTime()
          : this.type === CAMPAIGN_TYPES.AUTO &&
            automation_expiry_on_enabled &&
            automation_expiry_on
          ? new Date(automation_expiry_on).getTime()
          : 0,

      // Kiểm tra giới hạn ngày
      is_limit_date:
        (this.type === CAMPAIGN_TYPES.MANUAL &&
          expiry_on_enabled &&
          expiry_on) ||
        (this.type === CAMPAIGN_TYPES.AUTO &&
          automation_expiry_on_enabled &&
          automation_expiry_on)
          ? true
          : false,
      // Thời gian giới hạn
      limit_from_date:
        this.type === CAMPAIGN_TYPES.MANUAL && expiry_on_enabled && expiry_on
          ? new Date().toISOString().split('T')[0]
          : this.type === CAMPAIGN_TYPES.AUTO &&
            automation_expiry_on_enabled &&
            automation_expiry_on
          ? new Date().toISOString().split('T')[0]
          : null,
      limit_to_date:
        this.type === CAMPAIGN_TYPES.MANUAL && expiry_on_enabled && expiry_on
          ? new Date(expiry_on).toISOString().split('T')[0]
          : this.type === CAMPAIGN_TYPES.AUTO &&
            automation_expiry_on_enabled &&
            automation_expiry_on
          ? new Date(automation_expiry_on).toISOString().split('T')[0]
          : null,

      // Kích hoạt khuyến mãi
      trigger_for: trigger_for || null,

      // Đối tượng khách hàng
      apply_to_group: Array.isArray(groups) && groups.length > 0,
      target_groups:
        Array.isArray(groups) && groups.length > 0
          ? groups.map(id => ({ group_id: id }))
          : [],

      // Phạm vi áp dụng hàng hóa
      item_scope: 'all',
      applied_items: null,
      excluded_items: null,

      // Phương thức khuyến mãi
      discount_option: campaign_type,
      discount_type:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE
          ? product_id
          : discount_type === DISCOUNT_TYPES.PERCENT
          ? '%'
          : '$',
      discount_value:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE
          ? null
          : discount_value,
      reward_discount:
        campaign_type === MARKETING_CAMPAIGN_TYPES.SERVICE
          ? null
          : [
              {
                value: discount_value,
                type: discount_type === DISCOUNT_TYPES.PERCENT ? '%' : '$',
              },
            ],

      // Kênh truyền thông
      channels: channels.length > 0 ? channels.join(',') : null,
      channel_contents:
        Object.keys(channel_contents).length > 0 ? channel_contents : null,

      // Trạng thái
      active: true,

      // Các trường khác
      created_at: created_at
        ? new Date(created_at).toISOString()
        : new Date().toISOString(),
      id,
      apply_for_customer: !!apply_for_customer,
      customer_join: apply_for_customer
        ? JSON.stringify(customer_join || [])
        : null,
    };

    if (this.type === CAMPAIGN_TYPES.AUTO) {
      this.marketingService
        .saveAutoPromotion(request)
        .pipe(
          finalize(() => (this.isLoading = false)),
          takeUntil(this.destroyed$),
        )
        .subscribe({
          next: res => {
            this.message.success('Tạo chiến dịch tự động thành công');
            this.modalRef.close('success');
          },
        });
    } else if (this.type === CAMPAIGN_TYPES.MANUAL) {
      console.log('request đưa vào:', request),
        this.marketingService
          .saveManualPromotion(request)
          .pipe(
            finalize(() => (this.isLoading = false)),
            takeUntil(this.destroyed$),
          )
          .subscribe({
            next: res => {
              console.log('respone trả về:', res);
              this.message.success('Tạo chiến dịch tự động thành công');
              this.modalRef.close('success');
            },
          });
    } else {
      this.message.error('Có lỗi xảy ra với việc tạo chiến dịch');
      this.modalRef.close('error');
    }
  }
}
