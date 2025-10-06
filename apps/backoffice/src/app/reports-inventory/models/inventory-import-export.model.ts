/**
 * Interface for Inventory Import Export Request
 */
export interface InventoryImportExportRequestDto {
  start_date?: string;
  end_date?: string;
  warehouse_id?: string;
  product_variant_ids?: string[];
  category_ids?: string[];
  supplier_ids?: string[];
  transaction_category?: string;
  transaction_type?: string;
  document_type?: string;
  unit?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

/**
 * Interface for Inventory Import Export Item
 */
export interface InventoryImportExportItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  category_id: string;
  category_name: string;
  transaction_date: string;
  transaction_date_formatted: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_code: string;
  unit: string;
  opening_quantity: number;
  opening_value: number;
  import_quantity: number;
  import_value: number;
  export_quantity: number;
  export_value: number;
  closing_quantity: number;
  closing_value: number;
}

/**
 * Interface for Inventory Import Export Summary
 */
export interface InventoryImportExportSummaryDto {
  total_opening_value: number;
  total_opening_quantity: number;
  total_import_value: number;
  total_export_value: number;
  total_import_quantity: number;
  total_export_quantity: number;
  total_closing_value: number;
  total_closing_quantity: number;
}

/**
 * Interface for Inventory Import Export Response
 */
export interface InventoryImportExportResponseDto {
  items: InventoryImportExportItemDto[];
  summary: InventoryImportExportSummaryDto;
  pagination?: {
    total: number;
    page: number;
    limit: number;
  };
}