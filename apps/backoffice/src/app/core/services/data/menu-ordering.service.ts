import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  IMenuOrdering,
  ISearchMenuRequest,
  ISearchMenuResponse,
  ISearchMenuSiteRequest,
  ISearchMenuSiteResponse,
} from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';

@Injectable({
  providedIn: 'root',
})
export class MenuOrderingService {
  constructor(private http: HttpClient) {}

  createMenu() {
    return this.http.post<{ id: string }>(`/api/company/menu`, {});
  }

  saveDraft(body: IMenuOrdering) {
    return this.http.post<String>(
      `/api/company/menu/${body.id}/save-draft`,
      body,
    );
  }

  save(body: IMenuOrdering) {
    return this.http.post<String>(`/api/company/menu/${body.id}/save`, body);
  }

  delete(id: string) {
    return this.http.post<String>(`/api/company/menu/${id}/delete`, {});
  }

  search(body: ISearchMenuRequest) {
    return this.http.post<IReportResponse<ISearchMenuResponse>>(
      `/api/company/menu/search`,
      body,
    );
  }

  getDetail(id: string) {
    return this.http.get<IMenuOrdering>(`/api/company/menu/${id}`);
  }

  searchSiteMenu(body: ISearchMenuSiteRequest) {
    return this.http.post<IReportResponse<ISearchMenuSiteResponse>>(
      `/api/company/sites/search-site-menu`,
      body,
    );
  }

  configSiteMenu(body: {
    siteId: string;
    menus: { [key: string]: string };
    online_tax: { name: string; rate: number };
  }) {
    return this.http.put(
      `/api/company/sites/${body.siteId}/config-online-order`,
      body,
    );
  }

  getCityCode(body: { lat: number; lng: number }) {
    return this.http
      .disableApiPrefix()
      .get<{ _id: string; name: string }>(
        `https://apistg.ahamove.com/v1/order/city_detail?lat=${body.lat}&lng=${body.lng}`,
      );
  }
}
