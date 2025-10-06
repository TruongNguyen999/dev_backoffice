import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Site, SiteHierarchy } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { map, tap } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { ApiService } from '../api/api.services';

@Injectable({
  providedIn: 'root',
})
export class SiteService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) { }

  getSiteDetail<T>(id) {
    return this.http.post<IApiResponse<{ Site: T }>>(
      `${this.prefixPath}/sites/findOne/${id}`,
      {},
    );
  }

  getAllSite(body: any, isFilter: boolean = false): Observable<IApiResponse<{
    meta: { total: number; page: number; }; Sites: Site[]
  }>> {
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
      }/sites/findAll?${queryParams.toString()}`;

    return this.apiService.post<IApiResponse<{ Sites: Site[], meta: { total: number; page: number; } }>>(
      urlWithParams,
      body,
      { is_filter: isFilter }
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
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/sites/findAll${queryString}`;
    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Sites)
            ? res.data.Sites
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
  update(id: string, body: any): Observable<any> {
    return this.http.patch(`${this.prefixPath}/sites/${id}`, body);
  }

  updateStatus(id: string, body: any): Observable<any> {
    return this.http.patch(`${this.prefixPath}/sites/updateStatus/${id}`, body);
  }

  findOne(id: string): Observable<any> {
    const url = `${this.prefixPath}/Companies/findOne/${id}`;
    return this.http.post<IApiResponse<{ Company: any }>>(url, {}).pipe(
      map(res => {
        // console.log('-------------------------------------------------------- data :', res);
        if (res && res.data && res.data.Company) {
          return res.data.Company;
        }
        return null;
      }),
    );
  }
}
