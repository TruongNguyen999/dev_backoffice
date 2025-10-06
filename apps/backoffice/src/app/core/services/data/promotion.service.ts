import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PromotionService {
  private prefixPath = `${environment.apiUrl}/Promotions`;

  constructor(private http: HttpClient) {}

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      type?: string;
      active?: boolean;
      date_from?: string;
      date_to?: string;
      promotion_form?: string;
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
    if (queryParams.promotion_form)
      parts.push(
        'promotion_form=' + encodeURIComponent(queryParams.promotion_form),
      );
    if (queryParams.date_from)
      parts.push('date_from=' + encodeURIComponent(queryParams.date_from));
    if (queryParams.date_to)
      parts.push('date_to=' + encodeURIComponent(queryParams.date_to));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Promotions)
            ? res.data.Promotions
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

  findOne(id: string): Observable<any> {
    return this.http
      .post<IApiResponse<{ Promotion: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.Promotion) {
            return res.data.Promotion;
          }
          return null;
        }),
      );
  }
  create(body: any): Observable<any> {
    return this.http.post(`${this.prefixPath}/create`, body);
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
