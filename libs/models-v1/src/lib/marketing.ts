import { IPageRequest } from '@bepos/models-v1';

export interface IMarketingList extends IPageRequest {
  from: number;
  to: number;
  search_text: string;
  type: string;
  channels: string[];
}

export enum CAMPAIGN_TYPES {
  MANUAL = 'manual',
  AUTO = 'auto',
}

export enum CREATE_CAMPAIGN_STEPS {
  OVERVIEW = 0,
  TARGET = 1,
  PREVIEW = 2,
}

export enum DISCOUNT_TYPES {
  PERCENT = 'percent',
  AMOUNT = 'amount',
}

export enum PROMOTION_STATUS {
  DRAFT = 'draft',
  SENT = 'sent',
  SCHEDULED = 'scheduled',
  STOPPED = 'stopped',
}

export enum CHANNELS {
  EMAIL = 'email',
  IN_APP = 'inapp',
  SMS = 'sms',
  ZALO = 'zalo',
}

export enum MARKETING_CAMPAIGN_TYPES {
  DISCOUNT = 'discount',
  SERVICE = 'service',
  VOUCHER = 'voucher',
  CUSTOM = 'custom',
}

export enum TRIGGER_OPTIONS {
  SIGNED_UP = 'signed_up',
  BIRTHDAY = 'birthday',
  REVIEWED = 'reviewed',
  REFERRED = 'referred',
  NEW_APPOINTMENT = 'new_appointment',
  CONFIRM_APPOINTMENT = 'confirm_appointment',
  SALE_COMPLETED = 'sale_completed',
}

export enum TARGET_TYPES {
  ANY = 'any',
  CUSTOMER_GROUPS = 'customer_groups',
  CUSTOM = 'custom',
}

export enum AUTO_CAMPAIGN_INTERVALS {
  DAYS = 'days',
  WEEKS = 'weeks',
  MONTHS = 'months',
}

export interface CampaignSummary {
  campaign_type: string | any;
  channels: string;
  discount_type: DISCOUNT_TYPES;
  discount_value: string | number;
  expiry_on: null;
  id: string;
  name: string;
  no_of_redeemed: string | number;
  no_of_targets: string | number;
  product_name: string;
  redeemed_percentage: string | number;
  sites: string;
  started_at: string | number;
  status: PROMOTION_STATUS;
}
