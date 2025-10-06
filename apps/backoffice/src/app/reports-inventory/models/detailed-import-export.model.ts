/**
 * Interface for Detailed Import Export Request
 */
export interface DetailedImportExportRequestDto {
  start_date?: string;
  end_date?: string;
  warehouse_id?: string; // Giữ lại để đảm bảo tương thích ngược
  warehouse_ids?: string[]; // Mới: Hỗ trợ chọn nhiều kho hàng
  site_ids?: string[]; // Mới: Hỗ trợ chọn nhiều chi nhánh
  product_variant_ids?: string[];
  category_ids?: string[];
  supplier_ids?: string[];
  transaction_category?: string;
  transaction_type?: string;
  document_type?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

/**
 * Interface for Detailed Import Export Item
 */
export interface DetailedImportExportItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  product_name_parent: string;
  category_id: string;
  category_name: string;
  transaction_id: string;
  transaction_date: string;
  transaction_date_formatted: string;
  transaction_category: string;
  transaction_type: string;
  transaction_type_display: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_code: string;
  to_warehouse_id?: string;
  to_warehouse_name?: string;
  to_warehouse_code?: string;
  reference_code: string;
  supplier_id?: string;
  supplier_name?: string;
  supplier_code?: string;
  unit: string;
  quantity: number;
  unit_price: number;
  cost_price: number;
  in_quantity: number;
  out_quantity: number;
  in_value: number;
  out_value: number;
  note?: string;
}

/**
 * Interface for Detailed Import Export Summary
 */
export interface DetailedImportExportSummaryDto {
  total_import_value: number;
  total_export_value: number;
  total_import_quantity: number;
  total_export_quantity: number;
  value_change: number;
  quantity_change: number;
}

/**
 * Interface for Pagination
 */
export interface PaginationDto {
  total: number;
  page: number;
  limit: number;
}

/**
 * Interface for Detailed Import Export Response
 */
export interface DetailedImportExportResponseDto {
  items: DetailedImportExportItemDto[];
  summary: DetailedImportExportSummaryDto;
  pagination?: PaginationDto;
}