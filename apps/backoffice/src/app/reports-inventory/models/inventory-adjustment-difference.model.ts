export interface InventoryAdjustmentDifferenceRequestDto {
  start_date: string;
  end_date: string;
  site_ids?: string[];
  warehouse_ids?: string[];
  product_variant_ids?: string[];
  category_ids?: string[];
  limit?: number;
  page?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface InventoryAdjustmentDifferenceItemDto {
  id: string;
  product_variant_id: string;
  product_code: string;
  product_name: string;
  category_id: string;
  category_name: string;
  unit: string;
  overage_quantity: number;
  shortage_quantity: number;
  difference: number;
}

export interface InventoryAdjustmentDifferenceSummaryDto {
  total_overage_quantity: number;
  total_shortage_quantity: number;
  total_difference: number;
}

export interface PaginationDto {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface InventoryAdjustmentDifferenceResponseDto {
  items: InventoryAdjustmentDifferenceItemDto[];
  summary: InventoryAdjustmentDifferenceSummaryDto;
  pagination: PaginationDto;
}