import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  CampaignSummary,
  IStatisticsReportRequest,
  SiteHierarchy,
} from '@bepos/models-v1';
import { IApiResponse, IReportResponse } from '@bo/core/models';
import {
  getMarketingEndpoint,
  getSaleEndpoint,
} from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class MarketingService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(private http: HttpClient) {}

  getCampaignList(body: IStatisticsReportRequest) {
    return this.http.post<IApiResponse<{ Promotions: any[]; meta: any }>>(
      this.prefixPath + `/promotions/findAll`,
      body,
    );
  }

  searchCampaignList(body: IStatisticsReportRequest) {
    return this.http.post<IApiResponse<{ Promotions: any[]; meta: any }>>(
      this.prefixPath + `/promotions/findAll`,
      body,
    );
  }

  getAll(
    body: any,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
      type?: string;
      channels?: string;
      date_from?: string;
      date_to?: string;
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
    if (queryParams.channels)
      parts.push('channels=' + encodeURIComponent(queryParams.channels));
    if (queryParams.date_from)
      parts.push('date_from=' + encodeURIComponent(queryParams.date_from));
    if (queryParams.date_to)
      parts.push('date_to=' + encodeURIComponent(queryParams.date_to));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Promotions/findAll${queryString}`;

    return this.http.post<any>(url, body).pipe(
      map(res => {
        console.log('url đầy dủ:', url);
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
  downloadCampaignList(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + `/promotions/download`, body, {
      responseType: 'blob',
    });
  }

  savePromotion(body: any) {
    return this.http.post(this.prefixPath + '/promotion/save/v1', body);
  }

  getPromotionSummary(body: { id: string }) {
    return this.http.post<CampaignSummary>(
      this.prefixPath + `/promotions/summary/${body.id}`,
      {},
    );
  }

  getPromotionVouchers<T = any>(body: IStatisticsReportRequest) {
    return this.http.post<{ rows: T[]; meta: { agg: T } }>(
      this.prefixPath + `/vouchers/findAll`,
      body,
    );
  }

  getPromotionDetails(body: { id: string }) {
    return this.http.post<any>(
      this.prefixPath + `/promotions/findOne/${body.id}`,
      body,
    );
  }

  saveDraftPromotion(body: any) {
    return this.http.post<{ id: string }>(
      this.prefixPath + `/promotions/create`,
      body,
    );
  }

  saveManualPromotion(body: any) {
    return this.http.post<{ id: string }>(
      this.prefixPath + `/promotions/create`,
      body,
    );
  }

  deletePromotion(body: { id: string }) {
    return this.http.post(
      this.prefixPath + `/promotions/delete/${body.id}`,
      {},
    );
  }

  saveAutoPromotion(body: any) {
    return this.http.post<{ id: string }>(
      this.prefixPath + `/promotions/create`,

      body,
    );
  }

  stopAutoPromotion(body: { id: string }) {
    return this.http.post(
      this.prefixPath + `/promotions/stop-auto/${body.id}`,
      {},
    );
  }

  restartAutoPromotion(body: { id: string }) {
    return this.http.post(
      this.prefixPath + `/promotions/start-auto/${body.id}`,
      {},
    );
  }

  getZaloTemplate(body) {
    return this.http.post<any[]>(
      this.prefixPath + '/promotions/zalo/template',
      body,
    );
  }

  getAllSite(body) {
    //return this.http.post<IReportResponse<{ id: string, name: string, address: string, active: boolean }>>(`${this.prefixPath}/search`, body);
    return this.http.post<IApiResponse<{ Sites: SiteHierarchy[] }>>(
      `${this.prefixPath}/sites/findAll`,
      body,
    );
  }
}
