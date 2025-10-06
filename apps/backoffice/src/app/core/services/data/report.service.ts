import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private prefixPath = `${environment.apiUrl}/Orders`;

  constructor(private http: HttpClient) { }
  reportEndPosSession(
    body: any,
    site_id: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      discrepancy_status?: string;
      employee_id?: boolean;
      from_date?: string;
      to_date?: string;
      site_ids?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    let queryString = '';
    const parts: string[] = [];
    const headers = new HttpHeaders({
      'x-site-id': site_id,
    });
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.discrepancy_status)
      parts.push(
        'discrepancy_status=' +
        encodeURIComponent(queryParams.discrepancy_status),
      );
    if (queryParams.employee_id)
      parts.push(
        'employee_id=' + encodeURIComponent(String(queryParams.employee_id)),
      );
    if (queryParams.from_date)
      parts.push('from_date=' + encodeURIComponent(queryParams.from_date));
    if (queryParams.to_date)
      parts.push('to_date=' + encodeURIComponent(queryParams.to_date));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }
    if (queryParams.site_ids) {
      parts.push('site_ids=' + queryParams.site_ids);
    }
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/reportEndPosSession${queryString}`;

    return this.http.post<any>(url, body, { headers }).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.reportData)
            ? res.data.reportData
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
  reportDetailedRevenue(

    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      list_type?: string;
      employee_id?: boolean;
      from_date?: string;
      to_date?: string;
      site_ids?: string;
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
    if (queryParams.list_type)
      parts.push('list_type=' + encodeURIComponent(queryParams.list_type));
    if (queryParams.employee_id)
      parts.push(
        'employee_id=' + encodeURIComponent(String(queryParams.employee_id)),
      );
    if (queryParams.from_date)
      parts.push('from_date=' + encodeURIComponent(queryParams.from_date));
    if (queryParams.to_date)
      parts.push('to_date=' + encodeURIComponent(queryParams.to_date));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }
    if (queryParams.site_ids){
      parts.push('site_ids=' + queryParams.site_ids);
    }
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/reportDetailedRevenue${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        console.log('url:', url);
        console.log('res:', res);
        const rows = res && res.data;

        const meta =
          res && res.data && res.data.meta
            ? res.data.meta
            : {
              total: 0,
              page: queryParams.page || 1,
              limit: queryParams.limit || 10,
            };
        console.log('rows:', rows);
        return { rows, meta };
      }),
    );
  }
}
