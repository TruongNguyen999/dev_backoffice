import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ICashBookDetail, ICashBookHistoryBody, ICashBookVoucher, IReconciliation } from '@bepos/models-v1';
import { IExportRequestBody } from './models/export-vm';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

type NewVoucherId = string;

@Injectable({
  providedIn: 'root'
})
export class CashBookService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(
    private http: HttpClient
  ) { }

  retrieveHistory<T = any>(body: ICashBookHistoryBody) {
    return this.http.post<IApiResponse<{ CashMovements: T[], meta: any }>>(this.prefixPath + '/CashMovement/findAll', body);
  }

  downloadHistory(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/cashbooks/history/download/v1', body, { responseType: 'blob' });
  }

  retrieveTakingDetail(body: { id: string }) {
    return this.http.post<IReconciliation>(this.prefixPath + '/takings/details/v1', body);
  }

  retrieveCashBookDetail<T>(body: { id: string }) {
    return this.http.post<IApiResponse<{ProductCategory: T}>>(this.prefixPath + `/CashMovement/findOne/${body.id}`, {});
  }

  createCashBook<T>(cashbook: any) {
    return this.http.post<IApiResponse<{newCashMovement: T}>>(this.prefixPath + '/CashMovement/create', cashbook);
  }

  
  updateCashBook<T>(id: any, cashbook: any) {
    return this.http.patch<IApiResponse<{updateCashMovement: T}>>(this.prefixPath + `/CashMovement/${id}`, cashbook);
  }

  removeCashBook<T>(id: any) {
    return this.http.delete<IApiResponse<{CashMovement: T}>>(this.prefixPath + `/CashMovement/${id}`, {});
  }

  downloadCashBookItems(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/cashbooks/items/download/v1', body, { responseType: 'blob' });
  }

  downloadCashBookDetailedPayment(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/cashbooks/items-by-day/download/v1', body, { responseType: 'blob' });
  }

  getTransactionTypes(body) {
    return this.http.post<any>('/api/cashbook/sub-types', body);
  }
}
