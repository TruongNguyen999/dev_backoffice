import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IPaymentRequestBody } from '@bepos/models-v1';
import { getSaleEndpoint } from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  constructor( private http: HttpClient ) { }

  retrievePaymentOverall<T = any>(body: IPaymentRequestBody) {
    return this.http.post<{ rows:  T[], meta: {agg: T}}>(getSaleEndpoint() + '/api/payments/overall/v1', body);
  }

  downloadPaymentOverall(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/payments/overall/download/v1', body, { responseType: 'blob' });
  }

  retrievePaymentHistory<T = any>(body: IPaymentRequestBody) {
    return this.http.post<{ rows:  T[], meta: {agg: T}}>(getSaleEndpoint() + '/api/payments/history/v1', body);
  }

  downloadPaymentHistory(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/payments/history/download/v1', body, { responseType: 'blob' });
  }
}
