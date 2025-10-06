export enum END_POINTS {
  SALE_ENDPOINT = '/sale',
  CRM_ENDPOINT = '/crm',
  VOUCHER_ENDPOINT = '/voucher',
  CASHBOOK_ENDPOINT = '/cashbook',
  INVENTORY_ENDPOINT = '/inventory',
  REFERENCE_ENDPOINT = '/reference',
  APPOINTMENT_ENDPOINT = '/appointment',
  MARKETING_ENDPOINT = '/marketing',
  BEDISPLAY_ENDPOINT = '/be_display',
  NEWS_ENDPOINT = '/news',
  STAFF_ENDPOINT = '/staff',
  SETTING_ENDPOINT = '/setting',
}

export function getSaleEndpoint(version = 0) {
  return END_POINTS.SALE_ENDPOINT + (version ? `_v${version}` : '');
}

export function getCrmEndpoint(version = 0) {
  return END_POINTS.CRM_ENDPOINT + (version ? `_v${version}` : '');
}

export function getVoucherEndpoint(version = 0) {
  return END_POINTS.VOUCHER_ENDPOINT + (version ? `_v${version}` : '');
}

export function getCashbookEndpoint(version = 0) {
  return END_POINTS.CASHBOOK_ENDPOINT + (version ? `_v${version}` : '');
}

export function getInventoryEndpoint(version = 0) {
  return END_POINTS.INVENTORY_ENDPOINT + (version ? `_v${version}` : '');
}

export function getReferenceEndpoint(version = 2) {
  return END_POINTS.REFERENCE_ENDPOINT + (version ? `_v${version}` : '');
}

export function getAppointmentEndpoint(version = 0) {
  return END_POINTS.APPOINTMENT_ENDPOINT + (version ? `_v${version}` : '');
}

export function getMarketingEndpoint(version = 0) {
  return END_POINTS.MARKETING_ENDPOINT + (version ? `_v${version}` : '');
}

export function getBeDisplayEndpoint(version = 0) {
  return END_POINTS.BEDISPLAY_ENDPOINT + (version ? `_v${version}` : '');
}

export function getNewsEndpoint(version = 0) {
  return END_POINTS.NEWS_ENDPOINT + (version ? `_v${version}` : '');
}

export function getStaffEndpoint(version = 0) {
  return END_POINTS.STAFF_ENDPOINT + (version ? `_v${version}` : '');
}

export function getSettingEndpoint(version = 0) {
  return END_POINTS.SETTING_ENDPOINT + (version ? `_v${version}` : '');
}

