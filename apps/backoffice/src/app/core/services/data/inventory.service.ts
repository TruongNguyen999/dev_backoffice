import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import {
  ICreateAdjustmentOrderBody,
  IngredientUsageDetailRequestBody,
  INVENTORY_PATH_KEY,
  IOptionGroup,
  IProduct,
  IProductListRequestBody,
  IProductListResponse,
  IReStockRequestBody,
  IStockMovementHistoryRequestBody,
  IUsageByIngredientRequestBody,
  IUsageByProductRequestBody,
} from '@bepos/models-v1';
import { IApiResponse, IReportResponse } from '@bo/core/models';
import { getInventoryEndpoint } from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
import { environment } from 'apps/backoffice/src/environments/environment';
import { of } from 'rxjs';
import {
  DetailedImportExportRequestDto,
  DetailedImportExportResponseDto,
} from '../../../reports-inventory/models/detailed-import-export.model';
import {
  DetailedImportExportByTransactionRequestDto,
  DetailedImportExportByTransactionResponseDto,
} from '../../../reports-inventory/models/detailed-import-export-by-transaction.model';
import {
  ImportExportStockRequestDto,
  ImportExportStockResponseDto,
} from '../../../reports-inventory/models/import-export-stock.model';
import {
  ExportByDateRequestDto,
  ExportByDateResponseDto,
} from '@bo/reports-inventory/models/export-by-date.model';
import {
  WarehouseTransferReportByDateRequestDto,
  WarehouseTransferReportByDateResponseDto,
} from '@bo/reports-inventory/models/warehouse-transfer-report-by-date.model';
import {
  InventoryAdjustmentDifferenceRequestDto,
  InventoryAdjustmentDifferenceResponseDto,
} from '@bo/reports-inventory/models/inventory-adjustment-difference.model';
import {
  InventoryStockReportRequestDto,
  InventoryStockReportResponseDto,
} from '@bo/reports-inventory/models/inventory-stock-report.model';
import {
  WarehouseTransferReportRequestDto,
  WarehouseTransferReportResponseDto,
} from '@bo/reports-inventory/models/warehouse-transfer-report.model';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(private http: HttpClient) {}

  getPrefixByKey (key?: string, toLowerCase?: boolean) {
    if(key) {
      const value = INVENTORY_PATH_KEY[key] || ''

      return toLowerCase ? `/${value.toLowerCase()}` : value;
    }
    return ''
  }

  getStockOrders<T = any>(body: any, key?: string) {
    const queryParams = new URLSearchParams();
    for (const key in body) {
      if (body.hasOwnProperty(key) && body[key] != null) {
        if (Array.isArray(body[key])) {
          body[key].forEach(val => queryParams.append(key, val));
        } else {
          queryParams.set(key, body[key]);
        }
      }
    }

    const urlWithParams = `${
      this.prefixPath
    }/StockTransactions${this.getPrefixByKey(key, true)}/findAll${this.getPrefixByKey(key)}?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ stock_transactions: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getStockOrderDetail<T = any>(id: any, key?: string) {
    return this.http.post<IApiResponse<{ stock_transactions: T }>>(
      this.prefixPath + `/StockTransactions${this.getPrefixByKey(key, true)}/findOne${this.getPrefixByKey(key)}/${id}`,
      {},
    );
  }

  createStockOrder<T = any>(body: any, key?: string) {
    let headers = null;
    if(body.site_id) {
      headers = new HttpHeaders().set('x-site-id', body.site_id);
      delete body.site_id;
    }
    return this.http.post<IApiResponse<{ newStockTransaction: T[]; meta: any }>>(this.prefixPath + `/StockTransactions${this.getPrefixByKey(key, true)}/create${this.getPrefixByKey(key)}`, body, { headers });
  }

  updateStockOrder<T = any>(id: any, body: any, key?: string) {
    let headers = null;
    if(body.site_id) {
      headers = new HttpHeaders().set('x-site-id', body.site_id);
      delete body.site_id;
    }
    return this.http.patch<
      IApiResponse<{ updatedStockTransaction: T[]; meta: any }>
    >(this.prefixPath + `/StockTransactions${this.getPrefixByKey(key, true)}/${id}`, body, { headers });
  }

  removeStockOrder<T = any>(id: any, key?: string) {
    return this.http.delete<IApiResponse<{ deletedStockTransaction: T }>>(
      this.prefixPath + `/StockTransactions${this.getPrefixByKey(key, true)}/${id}`,
      {},
    );
  }

  /**
   *
   * @param body Lấy danh sách tồn kho
   * @returns
   */
  getStockCountReceipts<T = any>(body: any) {
    const queryParams = new URLSearchParams();
    for (const key in body) {
      if (body.hasOwnProperty(key) && body[key] != null) {
        if (Array.isArray(body[key])) {
          body[key].forEach(val => queryParams.append(key, val));
        } else {
          queryParams.set(key, body[key]);
        }
      }
    }

    const urlWithParams = `${
      this.prefixPath
    }/StockCountReceipts/findAll?${queryParams.toString()}`;

    return this.http.post<
      IApiResponse<{ stock_count_receipts: T[]; meta: any }>
    >(urlWithParams, body);
  }

  /**
   * Lấy thông tin phiếu kiểm kho
   * @param id
   * @returns
   */
  getStockCountReceipt<T = any>(id: any) {
    return this.http.post<IApiResponse<{ stock_count_receipt: T }>>(
      this.prefixPath + `/StockCountReceipts/findOne/${id}`,
      {},
    );
  }

  /**
   * Tạo phiếu kiểm kho
   * @param body
   * @returns
   */
  createStockCountReceipt<T = any>(body: any) {
    return this.http.post<
      IApiResponse<{ newStockCountReceipt: T[]; meta: any }>
    >(this.prefixPath + `/StockCountReceipts/create`, body);
  }

  /**
   * Cập nhật thông tin phiếu kiểm kho
   * @param id
   * @param body
   * @returns
   */
  updateStockCountReceipt<T = any>(id: any, body: any) {
    return this.http.patch<
      IApiResponse<{ updatedStockCountReceipt: T[]; meta: any }>
    >(this.prefixPath + `/StockCountReceipts/${id}`, body);
  }

  /**
   * Xóa kiểm kho
   * @param id 
   * @returns 
   */
  removeStockCountReceipt<T = any>(id: any) {
    return this.http.delete<IApiResponse<{ deletedStockCountReceipt: T }>>(
      this.prefixPath + `/StockCountReceipts/${id}`,
      {},
    );
  }

  getTransferWarehouses<T>(body: any) {
    return this.http.get<IApiResponse<{ TransferWarehouses: T[]; meta: any }>>(
      `/assets/data/transfer-warehouse.json`,
      // body,
    );
  }

  getWarehouses<T>(body: any = {}) {
    return this.http.post<IApiResponse<{ warehouses: T[]; meta: any }>>(
      this.prefixPath + '/Warehouses/findAll',
      body,
    );
  }

  getProductStock<T = any>(body: IProductListRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      this.prefixPath + '/products/stock',
      body,
    );
  }
  
  getOptionGroups() {
    return this.http.post<IReportResponse<IProductListResponse>>(
      this.prefixPath + '/option-group/search',
      {},
    );
  }

  getOptionGroupsByIds(ids: string[]) {
    if (!ids || ids.length === 0) return of([]);
    return this.http.get<IOptionGroup[]>(
      this.prefixPath + `/option-group/items?ids=${ids.join(',')}`,
      {},
    );
  }

  getProductsByCategory(ids: string[]) {
    return this.http.post<IProduct[]>(
      this.prefixPath + '/products/get-by-categories',
      { categories: ids },
    );
  }

  getProductsWithOptGroups(body: {
    opt_group_ids: string[];
    product_id: string;
  }) {
    return this.http.post<{ product: IProduct; optGroups: IProduct[] }>(
      this.prefixPath + '/products/get-with-opt-group',
      body,
    );
  }

  downloadProductStock(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/products/stock/download', body, {
      responseType: 'blob',
    });
  }

  createReStockOrder(body: IReStockRequestBody) {
    return this.http.post<any>(this.prefixPath + '/products/re-stock/v1', body);
  }

  getUsageByProduct<T = any>(body: IUsageByProductRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      this.prefixPath + '/ingredient-usage/v1',
      body,
    );
  }

  downloadUsageByProduct(body: IExportRequestBody) {
    return this.http.post(
      this.prefixPath + '/ingredient-usage/download/v1',
      body,
      { responseType: 'blob' },
    );
  }

  getUsageByIngredient<T = any>(body: IUsageByIngredientRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      '/inventory/api/inventory/material-usage/v1',
      body,
    );
  }

  downloadUsageByIngredient(body: IExportRequestBody) {
    return this.http.post(
      '/inventory/api/inventory/material-usage/download/v1',
      body,
      { responseType: 'blob' },
    );
  }

  getIngredientUsageDetail<T = any>(body: IngredientUsageDetailRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      '/inventory/api/inventory/material-usage-details/v1',
      body,
    );
  }

  downloadIngredientUsageDetail(body: IExportRequestBody) {
    return this.http.post(
      '/inventory/api/inventory/material-usage-details/download/v1',
      body,
      { responseType: 'blob' },
    );
  }

  getStockMovementHistory<T = any>(body: IStockMovementHistoryRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      getInventoryEndpoint() + this.prefixPath + '/stock-movement/v1',
      body,
    );
  }

  downloadStockMovementHistory(body: IExportRequestBody) {
    return this.http.post(
      getInventoryEndpoint() + this.prefixPath + '/stock-movement/download/v1',
      body,
      { responseType: 'blob' },
    );
  }

  getReport<T = any>(body) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      getInventoryEndpoint() + this.prefixPath + '/v1',
      body,
    );
  }

  downloadReport(body: IExportRequestBody) {
    return this.http.post(
      getInventoryEndpoint() + this.prefixPath + '/download/v1',
      body,
      { responseType: 'blob' },
    );
  }

  downloadStockOrders(body: IExportRequestBody) {
    return this.http.post(`/api/inventory/stock-orders/download`, body, {
      responseType: 'blob',
    });
  }

  getRecipe(body) {
    return this.http.post<any>(
      getInventoryEndpoint() + '/api/products/recipe/v1',
      body,
    );
  }

  createAdjustmentOrder(body: ICreateAdjustmentOrderBody) {
    return this.http.post<any>(
      this.prefixPath + '/adjustment-orders/create',
      body,
    );
  }

  getStockTransactionsReport(body: DetailedImportExportRequestDto) {
    return this.http.get<DetailedImportExportResponseDto>(
      this.prefixPath + '/inventory-reports/detailed-import-export',
      { params: body as any },
    );
  }

  downloadStockTransactionsReport(body: any) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/detailed-import-export/download',
      body,
      { responseType: 'blob' },
    );
  }

  getImportExportStockReport(body: ImportExportStockRequestDto) {
    return this.http.get<ImportExportStockResponseDto>(
      this.prefixPath + '/inventory-reports/import-export-stock',
      { params: body as any },
    );
  }

  downloadImportExportStockReport(body: ImportExportStockRequestDto) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/import-export-stock/download',
      body,
      { responseType: 'blob' },
    );
  }

  getExportReportByDate(body: ExportByDateRequestDto) {
    return this.http.get<ExportByDateResponseDto>(
      this.prefixPath + '/inventory-reports/export-report-by-date',
      { params: body as any },
    );
  }

  downloadExportReportByDate(body: ExportByDateRequestDto) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/export-report-by-date/download',
      body,
      { responseType: 'blob' },
    );
  }

  getWarehouseTransferReportByDate(body: WarehouseTransferReportByDateRequestDto) {
    return this.http.get<WarehouseTransferReportByDateResponseDto>(
      this.prefixPath + '/inventory-reports/warehouse-transfer-report-by-date',
      { params: body as any },
    );
  }

  downloadWarehouseTransferReportByDate(body: WarehouseTransferReportByDateRequestDto) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/warehouse-transfer-report-by-date/download',
      body,
      { responseType: 'blob' },
    );
  }

  getDetailedImportExportByTransaction(
    body: DetailedImportExportByTransactionRequestDto,
  ) {
    return this.http.get<DetailedImportExportByTransactionResponseDto>(
      this.prefixPath +
        '/inventory-reports/detailed-import-export-by-transaction',
      { params: body as any },
    );
  }

  downloadDetailedImportExportByTransaction(
    body: DetailedImportExportByTransactionRequestDto,
  ) {
    return this.http.post(
      this.prefixPath +
        '/inventory-reports/detailed-import-export-by-transaction/download',
      body,
      { responseType: 'blob' },
    );
  }

  getInventoryAdjustmentDifferenceReport(body: InventoryAdjustmentDifferenceRequestDto) {
    return this.http.get<InventoryAdjustmentDifferenceResponseDto>(
      this.prefixPath + '/inventory-reports/inventory-adjustment-difference',
      { params: body as any },
    );
  }

  downloadInventoryAdjustmentDifferenceReport(body: InventoryAdjustmentDifferenceRequestDto) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/inventory-adjustment-difference/download',
      body,
      { responseType: 'blob' },
    );
  }

  getWarehouseTransferReport(body: WarehouseTransferReportRequestDto) {
    return this.http.get<WarehouseTransferReportResponseDto>(
      this.prefixPath + '/inventory-reports/warehouse-transfer-report',
      { params: body as any },
    );
  }

  downloadWarehouseTransferReport(body: WarehouseTransferReportRequestDto) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/warehouse-transfer-report/download',
      body,
      { responseType: 'blob' },
    );
  }

  // Methods for Inventory Stock Report
  getBranches() {
    return this.http.post<IApiResponse<{ branches: any[]; meta: any }>>(
      this.prefixPath + '/branches/findAll',
      {}
    );
  }

  getProductTypes() {
    return this.http.post<IApiResponse<{ productTypes: any[]; meta: any }>>(
      this.prefixPath + '/product-types/findAll',
      {}
    );
  }

  getProducts() {
    return this.http.post<IApiResponse<{ products: any[]; meta: any }>>(
      this.prefixPath + '/products/findAll',
      {}
    );
  }

  getUnits() {
    return this.http.post<IApiResponse<{ units: any[]; meta: any }>>(
      this.prefixPath + '/units/findAll',
      {}
    );
  }

  getInventoryStockReport(params: InventoryStockReportRequestDto) {
    return this.http.get<InventoryStockReportResponseDto>(
      this.prefixPath + '/inventory-reports/inventory-stock-report',
      { params: params as any }
    );
  }

  // Phương thức cũ - được giữ lại để tương thích ngược
  getInventorySummary(params: any) {
    console.warn('getInventorySummary is deprecated, use getInventoryStockReport instead');
    return this.getInventoryStockReport(params).pipe(
      map(response => response.summary)
    );
  }

  // Phương thức cũ - được giữ lại để tương thích ngược
  getInventoryItems(params: any) {
    console.warn('getInventoryItems is deprecated, use getInventoryStockReport instead');
    return this.getInventoryStockReport(params).pipe(
      map(response => response.items)
    );
  }

  exportInventoryReport(params: any) {
    return this.http.post(
      this.prefixPath + '/inventory-reports/inventory-stock-report/download',
      params,
      { responseType: 'blob' }
    );
  }
}
