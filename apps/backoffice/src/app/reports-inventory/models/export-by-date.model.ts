import { PaginationDto } from './detailed-import-export.model';

export interface ExportByDateRequestDto {
  start_date?: string;
  end_date?: string;
  warehouse_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
  // Các thuộc tính đồng bộ với API Gateway
  site_ids?: string[];
  partner_type?: string;
  partner_ids?: string[];
  transaction_type?: string;
}

export interface ExportByDateItemDto {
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
  partner_id?: string;
  partner_name?: string;
  partner_type?: string;
  unit: string;
  export_quantity: number;
  export_value: number;
  export_type?: string;
  export_type_display?: string;
  reference_code?: string;
  note?: string;
}

export interface ExportByDateSummaryDto {
  total_export_quantity: number;
  total_export_value: number;
}

export interface ExportByDateResponseDto {
  items: ExportByDateItemDto[];
  summary: ExportByDateSummaryDto;
  pagination: PaginationDto;
}