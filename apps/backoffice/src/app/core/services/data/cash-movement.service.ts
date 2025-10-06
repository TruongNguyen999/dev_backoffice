import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CashMovementListService {
  private prefixPath = `${environment.apiUrl}/CashMovement`;

  constructor(private http: HttpClient) { }

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      employee_id?: string;
      from_date?: string;
      to_date?: string;
      direction?: string;
      type?: string;
      site_id?: string;
    },
  ): Observable<{ rows: any[]; meta: any, overview_report: any }> {
    let queryString = '';
    const parts: string[] = [];

    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.employee_id)
      parts.push('employee_id=' + encodeURIComponent(queryParams.employee_id));
    if (queryParams.from_date)
      parts.push('from_date=' + encodeURIComponent(queryParams.from_date));
    if (queryParams.to_date)
      parts.push('to_date=' + encodeURIComponent(queryParams.to_date));
    if (queryParams.direction)
      parts.push('direction=' + encodeURIComponent(queryParams.direction));
    if (queryParams.type)
      parts.push('type=' + encodeURIComponent(queryParams.type));
    if (queryParams.site_id)
      parts.push('site_id=' + encodeURIComponent(queryParams.site_id));

    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {

        const rows =
          res && res.data && Array.isArray(res.data.CashMovements)
            ? res.data.CashMovements
            : [];

        const meta =
          res && res.data && res.data.meta
            ? res.data.meta
            : {
              total: 0,
              page: queryParams.page || 1,
              limit: queryParams.limit || 10,
            };

        const overview_report = res.data.overview_report

        return { rows, meta, overview_report };
      }),
    );
  }
  create(body: any, siteId?: string): Observable<any> {
    const headers = new HttpHeaders({
      'x-site-id': siteId,
    });
    return this.http.post(`${this.prefixPath}/create`, body, { headers });
  }
  update(body: any, siteId?: string): Observable<any> {
    const headers = new HttpHeaders({
      'x-site-id': siteId,
    });
    return this.http.patch(`${this.prefixPath}/${body.id}`, body, { headers });
  }
  reportCashbookSummary(
    body: any,
    queryParams: {
      direction?: string;
      from_date?: string;
      to_date?: string;
      site_id?: string;
    },
  ): Observable<{ rows: any[] }> {
    let queryString = '';
    const parts: string[] = [];
    if (queryParams.from_date)
      parts.push('from_date=' + encodeURIComponent(queryParams.from_date));
    if (queryParams.to_date)
      parts.push('to_date=' + encodeURIComponent(queryParams.to_date));
    if (queryParams.direction)
      parts.push('direction=' + encodeURIComponent(queryParams.direction));
    if (queryParams.site_id)
      parts.push('site_id=' + encodeURIComponent(queryParams.site_id));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }
    const url = `${this.prefixPath}/reportCashbookSummary${queryString}`;
    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows = [res];
        return { rows };
      }),
    );
  }
}
