import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';
import { IApiResponse } from '@bo/core/models';

@Injectable({
  providedIn: 'root',
})
export class PromotionGiftService {
  private prefixPath = `${environment.apiUrl}/PromotionGiftList`;

  constructor(private http: HttpClient) {}

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      start_date?: string;
      end_date?: string;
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
    if (queryParams.status !== undefined)
      parts.push('status=' + encodeURIComponent(String(queryParams.status)));
    if (queryParams.start_date)
      parts.push('start_date=' + encodeURIComponent(queryParams.start_date));
    if (queryParams.end_date)
      parts.push('end_date=' + encodeURIComponent(queryParams.end_date));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.PromotionGiftList)
            ? res.data.PromotionGiftList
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
      .post<IApiResponse<{ PromotionGiftList: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.PromotionGiftList) {
            return res.data.PromotionGiftList;
          }
          return null;
        }),
      );
  }
  update(id: string, body: any): Observable<any> {
    return this.http.patch(`${this.prefixPath}/${id}`, body);
  }
  create(body: any): Observable<any> {
    return this.http.post(`${this.prefixPath}/create`, body);
  }
  removeMany(ids: string[]): Observable<any> {
    return this.http.post(`${this.prefixPath}/removeMany`, {
      ids,
    });
  }
}
