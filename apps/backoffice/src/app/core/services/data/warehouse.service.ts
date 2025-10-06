import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../api/api.services';

interface IWarehouseRequest {
  page: number;
  limit: number;
  search?: string;
  ui_mode?: string;
  company_id?: string;
  site_id?: string;
}

interface IWarehouseResponse {
  TableSections: Array<{
    id: string;
    name: string;
    status: string; // e.g., 'SCHEDULED', 'STOPPED', 'ACTIVE'
    [key: string]: any;
  }>;
  warehouses: Array<{
    id: string;
    name: string;
    [key: string]: any;
  }>;
  meta: {
    limit: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class WarehouseService {
  private prefixPath = `${environment.apiUrl}/Warehouses`;

  constructor(private apiService: ApiService, private http: HttpClient) { }

  private getHeaders(siteId?: string): HttpHeaders {
    let headers = new HttpHeaders();
    if (siteId) {
      headers = headers.set('x-site-id', siteId);
    }
    return headers;
  }

  getAllWarehouse(
    param: IWarehouseRequest,
  ): Observable<IApiResponse<IWarehouseResponse>> {
    let params = new HttpParams();
    params = params.set('ui_mode', 'backoffice');

    if (param.search) {
      params = params.set('search', param.search);
    }
    if (param.page) {
      params = params.set('page', param.page.toString());
    }
    if (param.limit) {
      params = params.set('limit', param.limit.toString());
    }
    if (param.site_id) {
      params = params.set('site_id', param.site_id);
    }

    return this.apiService.post<IApiResponse<IWarehouseResponse>>(
      `${this.prefixPath}/findAll`,
      param.company_id ? { company_id: param.company_id } : {},
      { params, is_filter: false },
    );
  }

  getWarehousesByCompany(companyId: string, siteId?: string): Observable<any[]> {
    return this.getAllWarehouse({
      page: 1,
      limit: 1000,
      company_id: companyId,
      site_id: siteId,
    }).pipe(
      map(response => {
        if (response.error !== 0) {
          throw new Error(
            response.msg || 'Đã xảy ra lỗi khi lấy danh sách kho',
          );
        }
        return response.data && response.data.warehouses
          ? response.data.warehouses
          : [];
      }),
    );
  }

  uploadFile(formData: FormData): Observable<any> {
    return this.http.post('/FileUpload/upload', formData);
  }

  createwarehouse<T>(body: {
    name: string;
    [key: string]: any;
  }): Observable<IApiResponse<{ newTable: T }>> {
    const { id, ...rest } = body;
    return this.http.post<IApiResponse<{ newTable: T }>>(
      `${this.prefixPath}/create`,
      rest,
      // {
      //   headers: this.getHeaders(siteId),
      // },
    );
  }

  // getWarehouseDetail<T>(
  //   id: string,
  // ): Observable<
  //   IApiResponse<{
  //     warehouses: any;
  //     Warehouse: any;
  //   }>
  // > {
  //   return this.http.post<IApiResponse<{ warehouses: any; Warehouse: any }>>(
  //     `${this.prefixPath}/findOne/${id}`,
  //     {},
  //   );
  // }

  getWarehouseDetail<T>(
    id: string,
  ): Observable<
    IApiResponse<{
      warehouses: any;
      Warehouse: any;
    }>
  > {
    const url = `${this.prefixPath}/findOne/${id}`;
    return this.apiService.post<
      IApiResponse<{ warehouses: any; Warehouse: any }>
    >(url);
  }

  updatewarehouse<T>(
    id: string,
    body: { name?: string;[key: string]: any },
  ): Observable<IApiResponse<{ newTable: T }>> {
    return this.http.patch<IApiResponse<{ newTable: T }>>(
      `${this.prefixPath}/${id}`,
      body,
    );
  }

  removeWarehouse<T>(
    id: string,
  ): Observable<IApiResponse<{ newSiteGroups: T }>> {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(
      `${this.prefixPath}/${id}`,
    );
  }
}
