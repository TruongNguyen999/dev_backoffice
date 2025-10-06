import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IPackageRedeemHistoryRequestBody, IPackageUsageBody, IPackageVM } from '@bepos/models-v1';
import { getSaleEndpoint } from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';

@Injectable({
  providedIn: 'root'
})
export class PackageService {

  constructor(
    private http: HttpClient
  ) { }

  retrievePackageUsage<T = any>(body: IPackageUsageBody) {
    return this.http.post<{ rows:  T[], meta: { agg: T }}>(getSaleEndpoint() + '/api/packages/usage/v1', body);
  }

  downloadPackageUsage(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/packages/usage/download/v1', body, { responseType: 'blob' });
  }

  downloadPackageUsageDetail(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/packages/detail/download/v1', body, { responseType: 'blob' });
  }

  retrievePackageDetail(body) {
    return this.http.post<IPackageVM>(getSaleEndpoint() + '/api/packages/detail/v1', body);
  }

  getPackageRedeemHistory<T = any>(body: IPackageRedeemHistoryRequestBody) {
    return this.http.post<{ rows: T[], meta: {agg: T}}>('/sale/api/packages/redeem-history/v1', body);
  }

  downloadPackageRedeemHistory(body: IExportRequestBody) {
    return this.http.post('/sale/api/packages/redeem-history/download/v1', body, {responseType: 'blob'});
  }
}
