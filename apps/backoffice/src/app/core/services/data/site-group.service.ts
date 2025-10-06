import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SiteGroupService {
  private prefixPath = `${environment.apiUrl}/SiteGroups`;
  constructor(private http: HttpClient) { }

  findOne<T>(id) {
    return this.http.post<IApiResponse<{ Site: T }>>(`${this.prefixPath}/findOne/${id}`, {});
  }

  create<T>(body) {
    const { id, ...rest } = body;
    return this.http.post<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/create`, rest);
  }

  update<T>(id, body) {
    return this.http.patch<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/${id}`, body);
  }

  updateWithColumn(id: string, body: any): Observable<any> {
    return this.http.patch(`${this.prefixPath}/${id}`, body);
  }

  delete<T>(id) {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/${id}`, {});
  }

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      status?: boolean;
      company_id?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    let queryString = '';
    const parts: string[] = [];
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (queryParams.status != null)
      parts.push('status=' + encodeURIComponent(queryParams.status));
    if (queryParams.company_id != null)
      parts.push('company_id=' + encodeURIComponent(queryParams.company_id));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;
    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.siteGroups)
            ? res.data.siteGroups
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
}
