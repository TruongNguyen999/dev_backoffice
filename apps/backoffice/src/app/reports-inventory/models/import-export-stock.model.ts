import { PaginationDto } from './detailed-import-export.model';

export interface ImportExportStockRequestDto {
  start_date?: string;
  end_date?: string;
  warehouse_ids?: string[];
  site_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface ImportExportStockItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  category_id: string;
  category_name: string;
  transaction_date: string;
  transaction_date_formatted: string;
  site_id?: string;
  site_name?: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_code: string;
  unit: string;
  attributes?: string;
  opening_quantity: number;
  opening_value: number;
  import_quantity: number;
  import_value: number;
  export_quantity: number;
  export_value: number;
  closing_quantity: number;
  closing_value: number;
}

export interface ImportExportStockSummaryDto {
  total_opening_quantity: number;
  total_opening_value: number;
  total_import_quantity: number;
  total_import_value: number;
  total_export_quantity: number;
  total_export_value: number;
  total_closing_quantity: number;
  total_closing_value: number;
}

export interface ImportExportStockResponseDto {
  items: ImportExportStockItemDto[];
  summary: ImportExportStockSummaryDto;
  pagination: PaginationDto;
}