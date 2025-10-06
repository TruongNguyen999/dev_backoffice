export interface UserInfo {
  uid: string;
  name: string;
  photo: string;
  employee_id: string;
  company_id: string;
  company_name: string;
  currency_code: string;
  country_code: string;
  is_admin: boolean;
  site_groups: UserSiteGroup[];
  permissions: UserPermissions;
  company_settings: Readonly<UserCompanySettings>;
  role: 'owner';

  // TODO: Remove this on next refactor
  is_include_gc: any;

  access_token: string;
  refresh_token: string;
}

export interface UserCompanySettings {
  allow_3months_report: boolean;
  allow_add_product_to_cashbook: boolean;
  allow_edit_cashbook_in_day: boolean;
  allow_to_assign_multiple_staff: boolean;
  assign_staff_per_product_sale_line: boolean;
  auto_logout: boolean;
  booking_allow_products: boolean;
  calendar_first_day_is_sunday: boolean;
  internal_training: {
    url: string;
    enable: boolean;
  };
  reports: {
    sale_category: {
      show_as_hierarchy: boolean;
    };
  };
  addons: {
    booking: number;
    cashmgr: number;
    giftcard: number;
    giftcard_network: number;
    inventory: number;
    layby: number;
    loyalty: number;
    onaccount: number;
    online_booking: number;
    package: number;
    promotion: number;
    register: number;
    sms: number;
    table: number;
    tag: number;
    void_reason: number;
    voucher: number;
  };
}

export interface UserProfile {
  address_line2: string;
  city: string;
  display_name: string;
  email: string;
  first_name: string;
  home_phone: string;
  id: string;
  last_name: string;
  mid_name: string;
  mobile_phone: string;
  photo_url: string;
  pin_required: string;
  pos_pin: string;
  postcode: string;
  state: string;
  street_address: string;
  suburb: string;
  work_phone: string;
}

export interface UserSiteGroup {
  id: null | string;
  name: null | string;
  sites: UserSite[];
}

export interface UserSite {
  id?: string;
  name?: string;
}

export interface UserPermissions {
  can_accept_pending_bookings: boolean;
  can_access_bo_bedisplay: boolean;
  can_access_bo_cash_book: boolean;
  can_access_bo_crm: boolean;
  can_access_bo_dashboard: boolean;
  can_access_bo_reports: boolean;
  can_access_bo_settings: boolean;
  can_access_bo_tables: boolean;
  can_adjust_item_price: boolean;
  can_adjust_loyalty_points: boolean;
  can_adjust_stock: boolean;
  can_checkout: boolean;
  can_delete_booking_cbo: boolean;
  can_delete_client: boolean;
  can_delete_giftcard: boolean;
  can_delete_open_sale_cbo: boolean;
  can_discount: boolean;
  can_discount_item: boolean;
  can_discount_predefined_only: boolean;
  can_edit_cash_movement_cbo: boolean;
  can_login: boolean;
  can_manage_adjustments: boolean;
  can_manage_clients: boolean;
  can_manage_expense: boolean;
  can_manage_inventory: boolean;
  can_manage_products: boolean;
  can_manage_supplier: boolean;
  can_manage_post: boolean;
  can_manually_open_cashdrawer: boolean;
  can_perform_cash_movement: boolean;
  can_reconcile_takings: boolean;
  can_refund: boolean;
  can_surcharge: boolean;
  can_surcharge_predefined_only: boolean;
  can_topup_giftcard: boolean;
  can_update_payments: boolean;
  can_view_booking_client_history: boolean;
  can_view_current_takings: boolean;
  can_view_sale_per_staff: boolean;
  can_void_items_sent_to_kitchen: boolean;
  can_void_sale: boolean;
}
