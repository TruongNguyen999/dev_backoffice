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
export class BarcodeTicketService {
  bodyRequest: ISalesByCustomerReportBody;
  private prefixPath = `${environment.apiUrl}/BarcodeTickets`;

  constructor(private http: HttpClient) {}

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      from_date?: string;
      to_date?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    let queryString = '';
    const parts: string[] = [];

    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.status)
      parts.push('status=' + encodeURIComponent(queryParams.status));
    if (queryParams.from_date)
      parts.push('from_date=' + encodeURIComponent(queryParams.from_date));
    if (queryParams.to_date)
      parts.push('to_date=' + encodeURIComponent(queryParams.to_date));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.BarcodeTicketsList)
            ? res.data.BarcodeTicketsList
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
}
