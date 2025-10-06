import { IPageRequest } from '@bepos/models-v1';

export interface IStaffActivitiesRequest extends IPageRequest {
  sites: string[] | null;
  employees: string[] | null;
  actions: string[] | null;
  entities: string[] | null;
  from: number;
  to: null;
}

export enum ACTIVITY_ENTITIES {
  APP = 'app',
  BOOKING = 'booking',
  CASH_DRAWER = 'cashdrawer',
  CUSTOMER = 'customer',
  GIFT_CARD = 'giftcard',
  ORDER = 'order',
  ORDER_ITEM = 'order.item',
  TAKINGS = 'takings'
}

export enum ACTIVITY_ACTIONS {
  ADJUSTED = 'adjusted',
  COMPLETE = 'complete',
  CREATE = 'create',
  DELETE = 'delete',
  DISCOUNT = 'discount',
  OPEN = 'open',
  PAY = 'pay',
  PRINT = 'print',
  UNDELETE = 'undelete',
  UPDATE = 'update',
  VOID = 'void'
}
