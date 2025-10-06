import { IProduct } from './product';
import { IPageRequest } from './requests/page-request';

export interface IInventoryReportBody {
  company_id?: string;
  products: string[] | null;
  sites: string[] | null;
  categories: string[];
  attributes?: string[];
  sort_field?: string;
  sort_direction?: 'asc' | 'desc';
  from?: number;
  to?: number;
  tz?: string;
  page?: number;
  size?: number;
}

export interface IStockOrderRequestBody extends IPageRequest {
  search_text: string;
  // type: string;
  // from_sites?: Array<string>;
  // to_sites?: Array<string>;
  // status: Array<string>;
  // arrival_on?: number;
  // flow?: 'external' | 'internal';
  from: number;
  to: number;
}

export interface IProductListRequestBody extends IPageRequest {
  products: Array<string>;
  sites: Array<string>;
  categories: Array<string>;
  active: boolean;
  lower_stock: boolean;
  out_of_stock: boolean;
  types?: string[];
}

export interface IUsageByProductRequestBody extends IPageRequest {
  sites: Array<string>;
  products: Array<string>;
  categories: Array<string>;
  from: number;
  to: number;
}

export interface IUsageByIngredientRequestBody extends IPageRequest {
  sites: Array<string>;
  products: Array<string>;
  from: number;
  to: number;
}

export interface IngredientUsageDetailRequestBody extends IPageRequest {
  sites: Array<string>;
  product_id: string;
  from: number;
  to: number;
}

export interface IStockMovementHistoryRequestBody extends IPageRequest {
  sites: Array<string>;
  actions: Array<string>;
  products: Array<string>;
  from: number;
  to: number;
}

export interface IReStockRequestBody extends IPageRequest {
  product_id: string;
  supplier_id: string;
  site_id: string;
  quantity: number;
  cost: number;
}

export interface ICreateAdjustmentOrderBody {
  order_no: string;
  ref?: string;
  deliver_due?: number;
  from_site_id?: string;
  to_site_id?: string;
  flow?: string;
}

export enum STOCK_ORDER_STATUS {
  SENT = 'sent',
  RECEIVING = 'receiving',
  CLOSED = 'closed',
  PARTIAL_CLOSED = 'partial_closed',
  CANCEL = 'cancel',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DELIVERED = 'delivered',

  DRAFT = 'draft',            // Phiếu nháp
  CONFIRMED = 'confirmed',    // Phiếu đã xác nhận
  COMPLETED = 'completed',    // Phiếu đã hoàn thành
  CANCELLED = 'cancelled',    // Phiếu đã bị hủy
  RETURNED = 'returned',      // Phiếu đã trả lại
  PARTIALLY_FULFILLED = 'partially_fulfilled', // Phiếu hoàn thành một phần
  PENDING = 'pending',        // Phiếu đang chờ xử lý
  IN_PROGRESS = 'in_progress' // Phiếu đang được xử lý
}

export const INVENTORY_TRANSACTION_TYPE = {
  INIT: 'init', // Khởi tạo tồn kho đầu kỳ
  RECEIPT: 'receipt', // Nhập kho (phiếu nhập)
  ISSUE: 'issue', // Xuất kho (phiếu xuất)
  ADJUSTMENT: 'adjustment', // Điều chỉnh kho
  TRANSFER_IN: 'transfer_in', // Nhập kho do chuyển kho
  TRANSFER_OUT: 'transfer_out', // Xuất kho để chuyển đi
  RETURN_SALE: 'return_sale', // Khách hàng trả hàng
  RETURN_PURCHASE: 'return_purchase', // Trả hàng nhà cung cấp
  MANUAL: 'manual', // Giao dịch nhập tay (thủ công)
  SALE: 'sale', // Bán hàng
  PURCHASE: 'purchase', // Mua hàng
  OTHER: 'other', // khác

  PR: 'purchase_request', // Phiếu nhập hàng
  EXPORT_STOCK_TAKE: 'export_stock_take', // Xuất kho kiểm kê
  IMPORT_STOCK_TAKE: 'import_stock_take', // Nhập kho kiểm kê
  EXPORT_RETURN: 'export_return',    // Xuất kho trả NCC
  EXPORT_CANCEL: 'export_cancel',    // Xuất kho hủy  
} as const;

export const STOCK_ISSUE_TYPE = {
  SELL: 'sell',        // Xuất kho bán hàng
  INTERNAL: 'internal',// Xuất kho nội bộ (ví dụ: chuyển kho)
  WASTE: 'waste',      // Xuất kho do hư hỏng, mất mát
  RETURN: 'return',    // Xuất kho trả lại hàng
  SAMPLE: 'sample',    // Xuất kho mẫu
  OTHER: 'other',      // Loại xuất kho khác
  STOCK_INIT: 'stock_init',      // Khai báo kho đầu kỳ
} as const;

export const STOCK_CATEGORY = {
  INIT: 'init', // Khoải tạo kho
  RECEIPT: 'receipt', // Phiếu nhập kho
  ISSUE: 'issue', // Phiếu xuất kho
  ADJUSTMENT: 'adjustment', // Phiếu điều chỉnh kho
  TRANSFER: 'transfer', // Phiếu chuyển kho
  PURCHASE_ORDER: 'purchase_order', // đơn nhập
  PURCHASE_REQUEST: 'purchase_request', // Yêu cầu mua hàng
} as const;


export const INVENTORY_PATH_KEY = {
  [STOCK_CATEGORY.RECEIPT]: 'Gr', // Phiếu nhập kho
  [STOCK_CATEGORY.ISSUE]: 'Issue', // Phiếu xuất kho
  [STOCK_CATEGORY.PURCHASE_ORDER]: 'Po', // đơn nhập
  [STOCK_CATEGORY.PURCHASE_REQUEST]: 'Pr', // Yêu cầu mua hàng
};

export const STOCK_CATEGORY_TO_ROUTE_PATH: Record<
  (typeof STOCK_CATEGORY)[keyof typeof STOCK_CATEGORY],
  string
> = {
  [STOCK_CATEGORY.PURCHASE_ORDER]: 'purchase-orders',
  [STOCK_CATEGORY.PURCHASE_REQUEST]: 'purchase-requests',
  [STOCK_CATEGORY.RECEIPT]: 'purchase-receipts',
  [STOCK_CATEGORY.ISSUE]: 'purchase-issues',
  [STOCK_CATEGORY.INIT]: 'purchase-init',
  [STOCK_CATEGORY.ADJUSTMENT]: 'purchase-adjustment',
  [STOCK_CATEGORY.TRANSFER]: 'purchase-transfer',
};

export const STOCK_CATEGORY_TO_I18N_KEY: Record<
  (typeof STOCK_CATEGORY)[keyof typeof STOCK_CATEGORY],
  string
> = {
  [STOCK_CATEGORY.PURCHASE_ORDER]: 'purchase_orders',
  [STOCK_CATEGORY.PURCHASE_REQUEST]: 'purchase_requests',
  [STOCK_CATEGORY.RECEIPT]: 'purchase_receipts',
  [STOCK_CATEGORY.ISSUE]: 'purchase_issues',
  [STOCK_CATEGORY.INIT]: 'purchase_init',
  [STOCK_CATEGORY.ADJUSTMENT]: 'purchase_adjustment',
  [STOCK_CATEGORY.TRANSFER]: 'purchase_transfer',
};
export const STOCK_CATEGORY_TO_CODE_KEY: Record<
  (typeof STOCK_CATEGORY)[keyof typeof STOCK_CATEGORY],
  string
> = {
  [STOCK_CATEGORY.PURCHASE_ORDER]: 'PUO',
  [STOCK_CATEGORY.PURCHASE_REQUEST]: 'PUR',
  [STOCK_CATEGORY.RECEIPT]: 'REG',
  [STOCK_CATEGORY.ISSUE]: 'ISS',
  [STOCK_CATEGORY.INIT]: 'INI',
  [STOCK_CATEGORY.ADJUSTMENT]: 'ADJ',
  [STOCK_CATEGORY.TRANSFER]: 'TRA',
};

export const STOCK_STATUS_LABELS: Record<string, string> = {
  draft: 'Phiếu nháp',
  confirmed: 'Phiếu đã xác nhận',
  completed: 'Phiếu đã hoàn thành',
  cancelled: 'Phiếu đã bị hủy',
  returned: 'Phiếu đã trả lại',
  partially_fulfilled: 'Phiếu hoàn thành một phần',
  pending: 'Phiếu đang chờ xử lý',
  in_progress: 'Phiếu đang được xử lý',
};

export const INVENTORY_STATUS_LABELS: Record<string, string> = {
  draft: 'Nháp',
  confirmed: 'Xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Bị hủy',
  returned: 'Trả lại',
  partially_fulfilled: 'Hoàn thành một phần',
  pending: 'Chờ xử lý',
  in_progress: 'Đang xử lý',
};

export interface IInventoryAdjustmentRequest extends IPageRequest {
  sites: Array<string>;
  status: Array<string>;
  from: number;
  to: number;
  search_text: string;
}

export interface IOptionGroup {
  id: string;
  name: string;
  items: IProduct[];
}

export interface IPriceListRequest extends IPageRequest {
  products: Array<string>;
  sites: Array<string>;
  categories: Array<string>;
  active: boolean;
  lower_stock: boolean;
  out_of_stock: boolean;
  types?: string[];
}
