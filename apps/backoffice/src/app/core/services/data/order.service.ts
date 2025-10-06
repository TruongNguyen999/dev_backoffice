import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { catchError, tap } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Order, ORDER_STATUS } from '@bepos/models-v1';
import { ApiService } from '@bo/core/services/api/api.services';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private prefixPath = `${environment.apiUrl}`;
  private connectHost = `${environment.hostUrl}`;
  private apiExportUrl = `${environment.apiExportUrl}`;

  constructor(private http: HttpClient, private apiService: ApiService) { }

  // Đơn hàng
  getOrderList<T = any>(body: any) {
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

    const urlWithParams = `${this.prefixPath
      }/Orders/findAll?${queryParams.toString()}`;

    return this.apiService.post<
      IApiResponse<{
        Orders: any[];
        result: T[];
        meta: any;
      }>
    >(urlWithParams, body);
  }

  // Hủy đơn hàng
  cancelOrder<T = any>(orderId: string) {
    const urlWithParams = `${this.prefixPath}/Orders/cancel-order/${orderId}?ui_mode=backoffice`;
    return this.apiService.post<IApiResponse<{ result: T[]; meta: any }>>(
      urlWithParams,
      {}
    ).pipe(
      tap((response) => console.log("Cancel Order Response 1:", response)),
      catchError((error) => {
        // console.error("Cancel Order Error 1:", error);
        return throwError(() => error);
      })
    );
  }
  // ==================

  getReportOrderList<T = any>(body: any) {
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

    const urlWithParams = `${this.prefixPath
      }/StockTransactions/report-product-order-summary?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ result: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getReportOrderByProduct<T = any>(body: any) {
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

    // const urlWithParams = `${
    //   this.prefixPath
    // }/StockTransactions/report-product-order-detail?${queryParams.toString()}`;

    // return this.http.post<IApiResponse<{ result: T[]; meta: any }>>(
    //   urlWithParams,
    //   {},
    // );
    return this.http.post(
      this.prefixPath +
      `/StockTransactions/report-product-order-detail/${body.product_id}`,
      body,
    );
  }

  getAll(
    body: any,
    siteId: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      orderKind?: string;
      excludeStatus?: string;
      customerType?: string;
      status?: string;
      issueInvoiceStatus?: string;
      paymentMethod?: string;
      employeeId?: string;
      fromDate?: string;
      toDate?: string;
      viewType?: string;
      uiMode?: 'backoffice';
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];
    const headers = new HttpHeaders({
      'X-SITE-ID': siteId,
    });
    if (queryParams.uiMode != null)
      parts.push('ui_mode=' + encodeURIComponent(queryParams.uiMode));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.orderKind)
      parts.push('order_kind=' + encodeURIComponent(queryParams.orderKind));
    if (queryParams.excludeStatus) {
      parts.push(
        'exclude_status=' + encodeURIComponent(queryParams.excludeStatus),
      );
    } else {
      parts.push('exclude_status=' + ORDER_STATUS.DRAFT);
    }
    if (queryParams.customerType)
      parts.push(
        'customer_type=' + encodeURIComponent(queryParams.customerType),
      );
    if (queryParams.status)
      parts.push('status=' + encodeURIComponent(queryParams.status));
    if (queryParams.issueInvoiceStatus)
      parts.push(
        'issue_invoice_status=' +
        encodeURIComponent(queryParams.issueInvoiceStatus),
      );
    if (queryParams.paymentMethod)
      parts.push(
        'payment_method=' + encodeURIComponent(queryParams.paymentMethod),
      );
    if (queryParams.employeeId)
      parts.push('employee_id=' + encodeURIComponent(queryParams.employeeId));
    if (siteId) parts.push('site_ids=' + encodeURIComponent(siteId));
    if (queryParams.fromDate)
      parts.push('from_date=' + encodeURIComponent(queryParams.fromDate));
    if (queryParams.toDate)
      parts.push('to_date=' + encodeURIComponent(queryParams.toDate));
    if (queryParams.viewType)
      parts.push('view_type=' + encodeURIComponent(queryParams.viewType));

    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Orders/findAll${queryString}`;
    return this.http.post<any>(url, body, { headers }).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Orders)
            ? res.data.Orders
            : [];

        const meta =
          res && res.data && res.data.meta
            ? res.data.meta
            : {
              total: 0,
              page: queryParams.page || 1,
              limit: queryParams.limit || 10,
            };

        return { rows, meta };
      }),
    );
  }

  findOneOrder(
    orderId: string,
    siteId: string,
    employeeId: string,
  ): Observable<IApiResponse<{ Order: any }>> {
    const headers = new HttpHeaders({
      'x-site-id': siteId,
      'x-employee-id': employeeId,
    });
    return this.http.post<IApiResponse<{ Order: any }>>(
      `${this.prefixPath}/Orders/findOne/${orderId}`,
      {},
      { headers },
    );
  }

  syncOrdersToEcom(orderId: string): Observable<IApiResponse<{ Order: any }>> {
    const headers = new HttpHeaders({
      'x-api-key': environment.apiKey,
    });

    return this.http.post<IApiResponse<{ Order: any }>>(
      `${this.connectHost}/SyncOrders/syncOrdersToEcom/${orderId}`,
      {},
      { headers },
    );
  }

  syncReturnToEcom(orderId: string): Observable<IApiResponse<{ Order: any }>> {
    const headers = new HttpHeaders({
      'x-api-key': environment.apiKey,
    });

    return this.http.post<IApiResponse<{ Order: any }>>(
      `${this.connectHost}/SyncOrders/syncReturnOrder/${orderId}`,
      {},
      { headers },
    );
  }

   getOrderById(orderId: string ): Observable<any> {
    const headers = new HttpHeaders({
      'x-api-key': environment.apiKey,
    });
    return this.http.post(`${this.connectHost}/Orders/findOneAndDecreaseReturnItem/${orderId}`,
      {},
      { headers },
    );
  }

  printerOrder(body: IExportRequestBody) {
    return this.http.post(`${this.apiExportUrl}/exports/generate`, 
      body, 
      { responseType: 'blob', headers: { 'Content-Type': 'application/json' } });
  }
}
