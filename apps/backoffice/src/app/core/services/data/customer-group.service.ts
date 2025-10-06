import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IApiResponse } from '@bo/core/models';
import { CustomerGroups } from '@bepos/models-v1';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CustomerGroupSevice {
  private prefixPath = `${environment.apiUrl}/CustomerGroups`;

  constructor(private http: HttpClient) { }

  getAllCustomerGroup(body: any) {
    return this.http.post<IApiResponse<{ CustomerGroups: any[] }>>(
      `${this.prefixPath}/findAllNoSites`,
      body,
    );
  }
  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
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

    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }
    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.CustomerGroups)
            ? res.data.CustomerGroups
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
  update(body: any, id: string): Observable<any> {
    return this.http.patch(`${this.prefixPath}/${id}`, body);
  }
}
