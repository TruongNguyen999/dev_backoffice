import { PaginationDto } from './detailed-import-export.model';

export interface WarehouseTransferReportByDateRequestDto {
  start_date?: string;
  end_date?: string;
  source_site_ids?: string[];
  source_warehouse_ids?: string[];
  dest_site_ids?: string[];
  dest_warehouse_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface WarehouseTransferReportByDateItemDto {
  product_variant_id: string;
  product_code: string;
  product_name: string;
  category_id: string;
  category_name: string;
  unit: string;
  total_quantity: number;
  daily_quantities: Record<string, number>;
}

export interface WarehouseTransferReportByDateSummaryDto {
  total_quantity: number;
}

export interface WarehouseTransferReportByDateDailyTotalDto {
  date: string;
  total_quantity: number;
}

export interface WarehouseTransferReportByDateResponseDto {
  items: WarehouseTransferReportByDateItemDto[];
  summary: WarehouseTransferReportByDateSummaryDto;
  daily_totals: WarehouseTransferReportByDateDailyTotalDto[];
  dates: string[];
  pagination: PaginationDto;
}