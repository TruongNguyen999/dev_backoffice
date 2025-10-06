import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { tap } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Order } from '@bepos/models-v1';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class OrderReturnService {
  private prefixPath = `${environment.apiUrl}`;
  private connectHost = `${environment.hostUrl}`;

  constructor(private http: HttpClient) {}

  getAllOrders(body: any, siteId: string, employeeId: string) {
    const headers = new HttpHeaders({
      'x-site-id': siteId,
      'x-employee-id': employeeId,
    });
    return this.http.post<IApiResponse<{ Orders: Order[] }>>(
      `${this.prefixPath}/Orders/findAll`,
      body,
      { headers },
    );
  }

  getAll(
    body: any,
    siteId: string,
    employeeId: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];
    const headers = new HttpHeaders({
      'x-employee-id': employeeId,
      'x-site-id': siteId,
    });
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Orders/findAll${queryString}`;
    console.log('Địa chị url :', url);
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
}
