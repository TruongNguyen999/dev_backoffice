import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Company } from '@bepos/models-v1';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { StorageKey, StorageService } from '@bo/core/services';
import { take, switchMap } from 'rxjs/operators';
import { CurrentUser } from '@bo/core/models/user.model';
import { IApiResponse } from '@bo/core/models';
import { ApiService } from '../api/api.services';
import { is } from 'date-fns/locale';

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
  constructor(
    private db: AngularFirestore,
    private http: HttpClient,
    private storage: StorageService,
    private apiService: ApiService,
  ) { }
  private prefixPath = `${environment.apiUrl}/Companies`;

  getCompany(body: { id: string }) {
    return this.db
      .collection('companies')
      .doc<Company>(body.id)
      .get()
      .pipe(map(snapshot => snapshot.data() as Company));
  }

  findOne(id: string): Observable<any> {
    return this.apiService
      .post<IApiResponse<{ Company: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
        { is_filter: true }
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.Company) {
            return res.data.Company;
          }
          return null;
        })
      );
  }

  update(id: string, body: any): Observable<any> {
    // console.log('Truyền vào dữ liệu :', body);
    return this.http.patch(`${this.prefixPath}/${id}`, body);
  }

  // Update với column nhấ định
  updateWithColumn(id: string, body: any): Observable<any> {
    // console.log('Truyền vào dữ liệu :', body);
    return this.http.patch(`${this.prefixPath}/update/${id}`, body);
  }


  getConfigBkavFromCurrentUser(): Observable<any> {
    return this.storage.get(StorageKey.CurrentUser).pipe(
      switchMap((user: any) => {
        const companyId = user.company_id;

        const url = `${this.prefixPath}/findOne/${companyId}`;
        return this.http.post<any>(url, {}).pipe(
          map(res => {
            return res.data.Company;
          }),
        );
      }),
    );
  }

  // cấu hình thông tin Hoá đơn điện tử

  updateConfigBkav(companyId: string, config: any): Observable<any> {
    const url = `${this.prefixPath}/${companyId}`;
    const body = {
      config_bkav: config,
    };
    return this.http.patch(url, body);
  }

  updateConfigBkavFromCurrentUser(config: any): Observable<any> {
    return this.storage.get(StorageKey.CurrentUser).pipe(
      switchMap((user: any) => {
        const companyId = user.company_id;
        if (!companyId) {
          return throwError(
            () => new Error('Không tìm thấy company_id trong Storage'),
          );
        }
        return this.updateConfigBkav(companyId, config);
      }),
    );
  }

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      industry?: string;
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
    if (queryParams.status)
      parts.push('active=' + encodeURIComponent(queryParams.status));
    if (queryParams.industry)
      parts.push('industry=' + encodeURIComponent(queryParams.industry));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Companies)
            ? res.data.Companies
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
