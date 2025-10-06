// Định nghĩa PaginationDto trực tiếp trong file này thay vì import từ module không tồn tại
export interface PaginationDto {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Request DTO
export class InventoryStockReportRequestDto {
  report_date?: string;
  site_ids?: string[];
  warehouse_ids?: string[];
  category_ids?: string[];
  product_variant_ids?: string[];
  unit_type?: string;
  show_by_lot?: boolean;
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

// Lot DTO
export class InventoryStockReportLotDto {
  lot_id: string;
  lot_code: string;
  warehouse_id: string;
  warehouse_name: string;
  quantity: number;
  expiry_date?: string;
  stock_value: number;
}

// Item DTO
export class InventoryStockReportItemDto {
  product_variant_id: string;
  product_code: string;
  product_name: string;
  product_attributes?: string;
  product_type: string;
  category_id: string;
  category_name: string;
  unit: string;
  converted_unit?: string;
  quantity: number;
  converted_quantity?: number;
  cost_price: number;
  stock_value: number;
  min_stock?: number;
  max_stock?: number;
  lots?: InventoryStockReportLotDto[];
}

// Summary DTO
export class InventoryStockReportSummaryDto {
  total_products: number;
  total_stock_value: number;
  below_threshold_count: number;
}

// Response DTO
export class InventoryStockReportResponseDto {
  items: InventoryStockReportItemDto[];
  summary: InventoryStockReportSummaryDto;
  pagination: PaginationDto;
}