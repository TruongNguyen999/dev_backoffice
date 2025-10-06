import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { tap } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Order, ORDER_STATUS } from '@bepos/models-v1';
import { ApiService } from '@bo/core/services/api/api.services';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class SupplierService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private apiService: ApiService) { }

  getSupplierList<T = any>(body: any) {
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

    const urlWithParams = `${this.prefixPath
      }/Suppliers/findAll?${queryParams.toString()}`;

    return this.apiService.post<
      IApiResponse<{
        Suppliers: any[];
        result: T[];
        meta: any;
      }>
    >(urlWithParams, body);
  }

  create<T>(body) {
    // console.log('rest', rest)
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

    const urlWithParams = `${this.prefixPath
      }/Suppliers/create?${queryParams.toString()}`;
    return this.apiService.post<T>(urlWithParams, body);
  }
}
