import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { ISalesByCustomerReportBody } from '@bepos/models-v1';

@Injectable({
  providedIn: 'root',
})
export class PaymentMethodService {
  customerId: string;
  bodyRequest: ISalesByCustomerReportBody;
  private prefixPath = `${environment.apiUrl}/PaymentMethods`;

  constructor(private http: HttpClient) {}

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      type?: string;
      active?: boolean;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];

    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.type)
      parts.push('type=' + encodeURIComponent(queryParams.type));
    if (queryParams.active !== undefined)
      parts.push('active=' + encodeURIComponent(String(queryParams.active)));

    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.PaymentMethods)
            ? res.data.PaymentMethods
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

  create(body: any): Observable<any> {
    return this.http.post(`${this.prefixPath}/create`, body);
  }

  findOne(id: string): Observable<any> {
    return this.http
      .post<IApiResponse<{ PaymentMethod: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.PaymentMethod) {
            return res.data.PaymentMethod;
          }
          return null;
        }),
      );
  }

  update(id: string, body: any): Observable<any> {
    return this.http.patch(`${this.prefixPath}/${id}`, body);
  }
  removeMany(ids: string[]): Observable<any> {
    return this.http.post(`${this.prefixPath}/removeMany`, {
      ids,
    });
  }
}
