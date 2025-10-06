import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  IOverallVoucherRequestBody,
  IVoucherDetailRequestBody,
  IVoucherHistoryRequestBody,
} from '@bepos/models-v1';
import { getVoucherEndpoint } from './constants/end-points';
import { IExportRequestBody } from './models/export-vm';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class VoucherService {
  private prefixPath = `${environment.apiUrl}/Vouchers`;

  constructor(private http: HttpClient) {}

  getAll(
    body: any,
    page: number = 1,
    limit: number = 10,
  ): Observable<{ rows: any[]; total: number }> {
    const code = body.code || '';
    const status = body.status || '';
    const discount_type = body.discount_type || '';
    const payload = Object.assign({}, body, { page, limit });
    return this.http
      .post<{ data: { Vouchers: any[]; meta: { total: number } } }>(
        `${this.prefixPath}/findAll?limit=${limit}&page=${page}&code=${code}&status=${status}&discount_type=${discount_type}`,
        payload,
      )
      .pipe(
        map(res => {
          let rows = [];
          let total = 0;

          if (res && res.data) {
            if (Array.isArray(res.data.Vouchers)) {
              rows = res.data.Vouchers;
            }

            if (res.data.meta && typeof res.data.meta.total === 'number') {
              total = res.data.meta.total;
            }
          }

          return { rows, total };
        }),
      );
  }

  createVoucher(body: any): Observable<any> {
    return this.http.post(`${this.prefixPath}/create`, body);
  }
  removeMany(ids: string[]): Observable<any> {
    return this.http.post(`${this.prefixPath}/removeMany`, {
      ids,
    });
  }
  updateVoucherStatus(id: string, body: { status: string }): Observable<any> {
    return this.http.patch<IApiResponse<any>>(`${this.prefixPath}/${id}`, body);
  }

  findOne(id: string): Observable<any> {
    return this.http
      .post<IApiResponse<{ Voucher: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.Voucher) {
            return res.data.Voucher;
          }
          return null;
        }),
      );
  }

  retrieveVoucherOverall<T = any>(body: IOverallVoucherRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      this.prefixPath + '/overall/v1',
      body,
    );
  }

  downloadVoucherOverall(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/overall/download/v1', body, {
      responseType: 'blob',
    });
  }

  retrieveVoucherHistory<T = any>(body: IVoucherHistoryRequestBody) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      this.prefixPath + '/history/v1',
      body,
    );
  }

  downloadVoucherHistory(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/history/download/v1', body, {
      responseType: 'blob',
    });
  }

  retrieveVoucherDetail<T = any>(body: IVoucherDetailRequestBody) {
    return this.http.post<T>(this.prefixPath + '/detail/v1', body);
  }

  downloadVoucherDetail(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/detail/download/v1', body);
  }
}
