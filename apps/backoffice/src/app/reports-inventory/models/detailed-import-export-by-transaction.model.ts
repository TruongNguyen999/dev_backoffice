/**
 * Interface for Detailed Import Export By Transaction Request
 */
export interface DetailedImportExportByTransactionRequestDto {
  start_date?: string;
  end_date?: string;
  site_ids?: string[];
  warehouse_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  partner_ids?: string[];
  partner_type?: string;
  transaction_category?: string;
  transaction_types?: string[];
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

/**
 * Interface for Detailed Import Export By Transaction Item
 */
export interface DetailedImportExportByTransactionItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  transaction_id: string;
  transaction_date: string;
  transaction_date_formatted: string;
  transaction_category: string;
  transaction_type: string;
  transaction_type_display: string;
  site_id: string;
  site_name: string;
  site_code: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_code: string;
  document_number: string;
  document_type: string;
  document_type_display?: string;
  created_by: string;
  partner_id?: string;
  partner_name?: string;
  partner_code?: string;
  category_name?: string;
  unit: string;
  in_quantity: number;
  out_quantity: number;
  in_value: number;
  out_value: number;
  note?: string;
}

/**
 * Interface for Detailed Import Export By Transaction Summary
 */
export interface DetailedImportExportByTransactionSummaryDto {
  total_import_value: number;
  total_export_value: number;
  total_import_quantity: number;
  total_export_quantity: number;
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
 * Interface for Detailed Import Export By Transaction Response
 */
export interface DetailedImportExportByTransactionResponseDto {
  items: DetailedImportExportByTransactionItemDto[];
  summary: DetailedImportExportByTransactionSummaryDto;
  pagination?: PaginationDto;
}