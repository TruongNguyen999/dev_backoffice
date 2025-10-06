import { PaginationDto } from './detailed-import-export.model';

export interface WarehouseTransferReportRequestDto {
  start_date?: string;
  end_date?: string;
  source_warehouse_ids?: string[];
  source_site_ids?: string[];
  dest_warehouse_ids?: string[];
  dest_site_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface WarehouseTransferReportItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  attribute: string;
  unit: string;
  category_id: string;
  category_name: string;
  transaction_date: string;
  transaction_date_formatted: string;
  export_site_id: string;
  export_site_name: string;
  export_warehouse_id: string;
  export_warehouse_name: string;
  import_site_id: string;
  import_site_name: string;
  import_warehouse_id: string;
  import_warehouse_name: string;
  export_quantity: number;
  import_quantity: number;
  difference: number;
  expected_import: number;
  expected_export: number;
}

export interface WarehouseTransferReportSummaryDto {
  total_export_quantity: number;
  total_import_quantity: number;
  total_difference: number;
  total_expected_import: number;
  total_expected_export: number;
}

export interface WarehouseTransferReportResponseDto {
  items: WarehouseTransferReportItemDto[];
  summary: WarehouseTransferReportSummaryDto;
  pagination: PaginationDto;
}