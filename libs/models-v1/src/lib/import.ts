export enum IMPORT_TYPES {
  CUSTOMERS = 'customers',
  PRODUCT_SERVICES = 'product_services',
  PRODUCTS = 'products',
  UPDATE_PRODUCTS = 'update_products',
  PACKAGES = 'packages',
  STAFF = 'staff',
  UPDATE_SERVICES = 'update_services',
  ADJUSTMENT_ORDER = 'adjustment_order'
}

export enum IMPORT_STATUS {
  PENDING = 'pending',
  LOADING = 'loading',
  VALIDATING = 'validating',
  IMPORTING = 'importing',
  REPORTING = 'reporting',
  COMPLETED = 'completed'
}

export interface IUploadProgress {
  company_id: string;
  employee_id: string;
  file: string;
  lang: string;
  pid: string;
  status: IMPORT_STATUS;
  type: string;
  tz: string;
  user_id: string;

  // validating, importing, reporting, completed
  total?: number;

  // importing, reporting, completed
  proceed?: number;

  // completed
  error?: number;
  feedback?: string | null;
  success?: number;
  errMsg?: string;
}
