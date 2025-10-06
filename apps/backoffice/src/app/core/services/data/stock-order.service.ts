import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  ICreateAdjustmentOrderBody,
  ISaveStockOrderRequest,
  IStockInfoOfProduct,
  IStockOrderDetailsResponse,
} from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import { getInventoryEndpoint } from '@bo/core/services/data/constants/end-points';
import { Observable } from 'rxjs';
import { IExportRequestBody } from './models/export-vm';

@Injectable({ providedIn: 'root' })
export class StockOrderService {
  constructor(private http: HttpClient) {}

  existStockOrderNo(body: any): Observable<boolean> {
    return this.http.post<boolean>(
      getInventoryEndpoint() + '/api/stock-orders/validate/order-no/v1',
      body,
    );
  }

  getStockInfoOfProducts(body: { site_id: string; products: string[] }) {
    return this.http.post<IReportResponse<IStockInfoOfProduct>>(
      getInventoryEndpoint() + '/api/inventory/get-product-stocks/v1',
      body,
    );
  }

  getOrderDetails(body: { id: string }) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/stock-orders/detail/${body.id}`,
      body,
    );
  }

  createPurchaseOrder(body: ISaveStockOrderRequest) {
    return this.http.post<{ id: string }>(
      `/api/inventory/purchase-orders/create`,
      body,
    );
  }

  createTransferOrder(body: ISaveStockOrderRequest) {
    return this.http.post<{ id: string }>(
      `/api/inventory/transfer-orders/create`,
      body,
    );
  }

  sendPurchaseOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/send/${body.id}`,
      body,
    );
  }

  sendTransferOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/transfer-orders/send/${body.id}`,
      body,
    );
  }

  deliverPurchaseOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/deliver/${body.id}`,
      {},
    );
  }

  deliverTransferOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/transfer-orders/deliver/${body.id}`,
      {},
    );
  }

  approvePurchaseOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/approve/${body.id}`,
      body,
    );
  }

  rejectPurchaseOrder(body: ISaveStockOrderRequest) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/reject/${body.id}`,
      {},
    );
  }

  closePurchaseOrder(body: { id: string }) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/close/${body.id}`,
      {},
    );
  }

  closeTransferOrder(body: { id: string }) {
    return this.http.post<IStockOrderDetailsResponse>(
      `/api/inventory/purchase-orders/close/${body.id}`,
      {},
    );
  }

  receiveTransferOrder(body: any) {
    return this.http.post(
      `/api/inventory/transfer-orders/receive/${body.id}`,
      body,
    );
  }

  receivePurchaseOrder(body: any) {
    return this.http.post(
      `/api/inventory/purchase-orders/receive/${body.id}`,
      body,
    );
  }

  deletePurchaseOrder(body: any) {
    return this.http.post(
      `/api/inventory/purchase-orders/delete/${body.id}`,
      {},
    );
  }

  deleteTransferOrder(body: any) {
    return this.http.post(
      `/api/inventory/transfer-orders/delete/${body.id}`,
      {},
    );
  }

  cancelPurchaseOrder(body: any) {
    return this.http.post(
      `/api/inventory/purchase-orders/cancel/${body.id}`,
      {},
    );
  }

  cancelTransferOrder(body: any) {
    return this.http.post(
      `/api/inventory/transfer-orders/cancel/${body.id}`,
      {},
    );
  }

  createAdjustmentOrder(body: ICreateAdjustmentOrderBody) {
    return this.http.post<any>('/api/inventory/adjustment-orders/create', body);
  }

  deleteAdjustmentOrder(body: { id: string }) {
    return this.http.post<any>(
      `/api/inventory/adjustment-orders/delete/${body.id}`,
      {},
    );
  }

  confirmAdjustmentOrder(body: ISaveStockOrderRequest) {
    return this.http.post<any>(
      `/api/inventory/adjustment-orders/confirm/${body.id}`,
      body,
    );
  }

  exportOrder(id: string, body: IExportRequestBody) {
    //getStaffEndpoint() + '/api/employees/search/download/v1'
    return this.http.post(
      `/api/inventory/stock-orders/detail/${id}/download`,
      body,
      {
        responseType: 'blob',
      },
    );
  }
}
