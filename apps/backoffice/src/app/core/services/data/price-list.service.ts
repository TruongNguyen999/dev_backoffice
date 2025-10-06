import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PriceListService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  search<T = any>(body) {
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

    const urlWithParams = `${
      this.prefixPath
    }/PriceList/findAll?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ priceLists: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  create(body) {
    return this.http.post<IApiResponse>(
      this.prefixPath + '/PriceList/create',
      body,
    );
  }

  update(id: string, body: any) {
    return this.http.patch<IApiResponse>(
      this.prefixPath + `/PriceList/${id}`,
      body,
    );
  }

  getDetail(id) {
    return this.http.post<IApiResponse<{ role: any }>>(
      this.prefixPath + `/PriceList/findOne/${id}`,
      {},
    );
  }

  delete(id) {
    return this.http.delete<IApiResponse>(
      this.prefixPath + `/PriceList/remove/${id}`,
      {},
    );
  }
}
