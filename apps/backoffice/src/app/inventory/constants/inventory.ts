export enum INVENTORY_IDS {
  PURCHASE_ORDER_REQUEST = 'purchase_order_request',
  PURCHASE_ORDER_APPROVE = 'purchase_order_approve',
  PRODUCT_LIST = 'product_list',
  STOCK_MOVEMENT_HISTORY = 'stock_movement_history',
  TRANSFER_ORDER_REQUEST = 'transfer_order_request',
  ADJUSTMENT_ORDERS = 'adjustment_orders',
  RECEIVE_PURCHASE_ORDERS = 'receive_purchase_orders',
  RECEIVE_TRANSFER_ORDERS = 'receive_transfer_orders'
}

export enum STOCK_ORDER_TYPES {
  PURCHASE = 'purchase',
  TRANSFER = 'transfer',
  ADJUST = 'adjust',
  RECEIVE = 'receive'
}

export enum STOCK_ORDER_FLOWS {
  EXTERNAL = 'external',
  INTERNAL = 'internal'
}

export enum STOCK_ACTION_ACTIONS {
  INIT_STOCK = 'initstock',
  SOLD = 'sold',
  NEWSTOCK = 'newstock',
  RETURN = 'return',
  ADJUSTMENT = 'adjustment',
  TRANSFER = 'transfer',
  INTERNAL_USE = 'internal_use',
  DAMAGED = 'damaged',
  VOIDED = 'voided',
  EXPIRED = 'expired',
  ALLOCATED = 'allocated',
  COUNTED = 'counted',
  OTHER = 'other',

}

export enum STOCK_ACTION_STATUS {
  UNFINALIZED = 'unfinalized',
  FINALIZED = 'finalized'
}

export enum STOCK_ACTION_TYPES {
  INCREASE = 'increase',
  DECREASE = 'decrease'
}
