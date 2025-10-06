// import { HttpClient } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import {
//   ICanTrackStockProductListResponse,
//   ICategory,
//   IProduct,
//   IProductListRequest,
//   IProductListResponse,
//   IStatisticsReportRequest,
//   ITagListRequest,
//   ITagRequest,
// } from '@bepos/models-v1';
// import { IApiResponse, IReportResponse } from '@bo/core/models';
// import { getReferenceEndpoint } from '@bo/core/services/data/constants/end-points';
// import { environment } from 'apps/backoffice/src/environments/environment';
// import { of } from 'rxjs';

// @Injectable({
//   providedIn: 'root',
// })
// export class ReferenceService {
//   private prefixPath = `${environment.apiUrl}`;

//   constructor(private http: HttpClient) {}

//   getTags(body: ITagRequest) {
//     return this.http.post<IApiResponse<{ rows: any[] }>>(
//       this.prefixPath + '/tags/findAll',
//       body,
//     );
//   }

//   getTagsList(body: ITagListRequest) {
//     return this.http.post<IApiResponse<{ Tags: any[] }>>(
//       this.prefixPath + '/tags/findAll',
//       body,
//     );
//   }

//   searchProducts(body: ITagRequest) {
//     return this.http.post<{ Tags: any[] }>(
//       this.prefixPath + '/products/suggest/v1',
//       body,
//     );
//   }

//   getServices(body: IProductListRequest) {
//     return this.http.post<IReportResponse<IProductListResponse>>(
//       '/api/inventory/products/search',
//       {
//         ...body,
//         types: ['service'],
//       },
//     );
//   }

//   getModifiers(body: IProductListRequest) {
//     return this.http.post<IReportResponse<IProductListResponse>>(
//       '/api/inventory/products/search',
//       {
//         ...body,
//         types: ['modifier'],
//       },
//     );
//   }

//   getProducts(body: IProductListRequest) {
//     return this.http.post<IReportResponse<IProductListResponse>>(
//       this.prefixPath + '/products/findAll',
//       body,
//     );
//   }

//   getBookableProducts<T = any>(body: IProductListRequest) {
//     return this.http.post<IReportResponse<IProductListResponse>>(
//       this.prefixPath + '/products/findAll',
//       {
//         ...body,
//         available_to_book: true,
//       },
//     );
//   }

//   getCanTrackStockProducts<T = any>(body: IProductListRequest) {
//     return this.http.post<IReportResponse<ICanTrackStockProductListResponse>>(
//       '/api/inventory/products/suggest',
//       body,
//     );
//   }

//   getListCustomerGroup() {
//     return this.http.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
//       this.prefixPath + '/CustomerGroups/findAll',
//       {},
//     );
//   }

//   suggestCustomerGroups(body: ITagRequest) {
//     return this.http.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
//       this.prefixPath + '/CustomerGroups/findAll',
//       body,
//     );
//   }

//   getCustomerGroups(body?: ITagRequest) {
//     return this.http.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
//       this.prefixPath + '/CustomerGroups/findAll',
//       body,
//     );
//   }

//   getCrmSources(body?: ITagRequest) {
//     return this.http.post<IApiResponse<{ CustomerSources: any[]; meta: any }>>(
//       this.prefixPath + '/CustomerSources/findAll',
//       body,
//     );
//   }

//   getCrmSourcesV2(body?: ITagRequest) {
//     return this.http.post<IApiResponse<{ CustomerSources: any[]; meta: any }>>(
//       this.prefixPath + '/CustomerSources/findAll',
//       body,
//     );
//   }

//   searchEmployees(body: ITagRequest) {
//     return this.http.post<IApiResponse<{ Employees: any[]; meta: any }>>(
//       this.prefixPath + '/employees/findAll',
//       body,
//     );
//   }

//   getEmployees(body: any) {
//     return this.http.post<IApiResponse<{ Employees: any[]; meta: any }>>(
//       this.prefixPath + '/employees/findAll',
//       body,
//     );
//   }

//   suggestPackages<T = any>(body: ITagRequest) {
//     return this.http.post<{ rows: T[] }>(
//       this.prefixPath + '/products/suggest/v1',
//       { ...body, type: 'package' },
//     );
//   }

//   suggestCustomers<T = any>(body: ITagRequest) {
//     return this.http.post<IApiResponse<{ Customers: any[]; meta: any }>>(
//       this.prefixPath + '/customers/findAll',
//       body,
//     );
//   }

//   getCustomers<T = any>(body: ITagRequest) {
//     return this.http.post<IApiResponse<{ Customers: any[]; meta: any }>>(
//       this.prefixPath + '/customers/findAll',
//       body,
//     );
//   }

//   getGiftCardIssuers() {
//     return this.http.post<any[]>(
//       this.prefixPath + '/api/companies/giftcard-issuers/v1',
//       {},
//     );
//   }

//   getPaymentMethods() {
//     return this.http.post<IApiResponse>(
//       this.prefixPath + '/PaymentMethods/findAll',
//       {},
//     );
//   }

//   getGCCompanySitesHierarchy() {
//     return this.http.post<any[]>(
//       this.prefixPath + '/api/sites/gc-company-sites-hierarchy/v1',
//       {},
//     );
//   }

//   getAdjustments(body: ITagRequest) {
//     return this.http.post<IReportResponse>(
//       this.prefixPath + '/api/adjustments/list/v1',
//       body,
//     );
//   }

//   getSuppliers() {
//     return this.http.post<IApiResponse<{ Suppliers: any[]; meta: any }>>(
//       this.prefixPath + '/Suppliers/findAll',
//       {},
//     );
//   }

//   searchCrmNextActions(body: ITagRequest) {
//     return this.http.post(
//       this.prefixPath + '/api/crm-next-actions/list/v1',
//       body,
//     );
//   }

//   searchCrmChannel(body: ITagRequest) {
//     return this.http.post(
//       this.prefixPath + '/api/crm-social-channels/list/v1',
//       body,
//     );
//   }

//   getSiteDetail(body: { id: string }) {
//     return this.http.post<{ rows: any[]; data: any }>(
//       this.prefixPath + '/api/sites/detail/v1',
//       body,
//     );
//   }

//   getDisplayList(body: IStatisticsReportRequest) {
//     return this.http.post<IReportResponse>(`/api/reference/displays`, body);
//   }

//   getSurveyQuestions() {
//     return this.http.post<any>(
//       `${getReferenceEndpoint(2)}/api/survey-screen/list/v1`,
//       {},
//     );
//   }

//   getSites(body: { include_inactive: boolean; ignore_accessibility: boolean }) {
//     return this.http.post<IApiResponse<{ Sites: any[]; meta: any }>>(
//       this.prefixPath + `/sites/findAll`,
//       body,
//     );
//   }
// }


import { Injectable } from '@angular/core';
import { ApiService } from '../api/api.services';
import {
  ICanTrackStockProductListResponse,
  ICategory,
  IProduct,
  IProductListRequest,
  IProductListResponse,
  IStatisticsReportRequest,
  ITagListRequest,
  ITagRequest,
} from '@bepos/models-v1';
import { IApiResponse, IReportResponse } from '@bo/core/models';
import { getReferenceEndpoint } from '@bo/core/services/data/constants/end-points';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ReferenceService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private apiService: ApiService) { }

  getModules(body: any): Observable<any> {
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
      }/Modules/findAll?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body, { is_filter: true })
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          return throwError(() => new Error('Failed to fetch modules'));
        })
      );
  }

  getTags(body: ITagRequest) {
    return this.apiService.post<IApiResponse<{ rows: any[] }>>(
      this.prefixPath + '/tags/findAll',
      body,
      { is_filter: true }
    );
  }

  getTagsList(body: ITagListRequest) {
    return this.apiService.post<IApiResponse<{ Tags: any[] }>>(
      this.prefixPath + '/tags/findAll',
      body,
      { is_filter: true }
    );
  }

  searchProducts(body: ITagRequest) {
    return this.apiService.post<{ Tags: any[] }>(
      this.prefixPath + '/products/suggest/v1',
      body,
      { is_filter: true }
    );
  }

  getServices(body: IProductListRequest) {
    return this.apiService.post<IReportResponse<IProductListResponse>>(
      '/api/inventory/products/search',
      {
        ...body,
        types: ['service'],
      },
      { is_filter: true }
    );
  }

  getModifiers(body: IProductListRequest) {
    return this.apiService.post<IReportResponse<IProductListResponse>>(
      '/api/inventory/products/search',
      {
        ...body,
        types: ['modifier'],
      },
      { is_filter: true }
    );
  }

  getProducts(body: IProductListRequest) {
    return this.apiService.post<IReportResponse<IProductListResponse>>(
      this.prefixPath + '/products/findAll',
      body,
      { is_filter: true }
    );
  }

  getBookableProducts<T = any>(body: IProductListRequest) {
    return this.apiService.post<IReportResponse<IProductListResponse>>(
      this.prefixPath + '/products/findAll',
      {
        ...body,
        available_to_book: true,
      },
      { is_filter: true }
    );
  }

  getCanTrackStockProducts<T = any>(body: IProductListRequest) {
    return this.apiService.post<IReportResponse<ICanTrackStockProductListResponse>>(
      '/api/inventory/products/suggest',
      body,
      { is_filter: true }
    );
  }

  getListCustomerGroup() {
    return this.apiService.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
      this.prefixPath + '/CustomerGroups/findAll',
      {},
      { is_filter: true }
    );
  }

  suggestCustomerGroups(body: ITagRequest) {
    return this.apiService.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
      this.prefixPath + '/CustomerGroups/findAll',
      body,
      { is_filter: true }
    );
  }

  getCustomerGroups(body?: ITagRequest) {
    return this.apiService.post<IApiResponse<{ CustomerGroups: any[]; meta: any }>>(
      this.prefixPath + '/CustomerGroups/findAll',
      body,
      { is_filter: true }
    );
  }

  getCrmSources(body?: ITagRequest) {
    return this.apiService.post<IApiResponse<{ CustomerSources: any[]; meta: any }>>(
      this.prefixPath + '/CustomerSources/findAll',
      body,
      { is_filter: true }
    );
  }

  getCrmSourcesV2(body?: ITagRequest) {
    return this.apiService.post<IApiResponse<{ CustomerSources: any[]; meta: any }>>(
      this.prefixPath + '/CustomerSources/findAll',
      body,
      { is_filter: true }
    );
  }

  searchEmployees(body: ITagRequest) {
    return this.apiService.post<IApiResponse<{ Employees: any[]; meta: any }>>(
      this.prefixPath + '/employees/findAll',
      body,
      { is_filter: true }
    );
  }

  getEmployees(body: any) {
    return this.apiService.post<IApiResponse<{ Employees: any[]; meta: any }>>(
      this.prefixPath + '/employees/findAll',
      body,
      { is_filter: true }
    );
  }

  suggestPackages<T = any>(body: ITagRequest) {
    return this.apiService.post<{ rows: T[] }>(
      this.prefixPath + '/products/suggest/v1',
      { ...body, type: 'package' },
      { is_filter: true }
    );
  }

  suggestCustomers<T = any>(body: ITagRequest) {
    return this.apiService.post<IApiResponse<{ Customers: any[]; meta: any }>>(
      this.prefixPath + '/customers/findAll',
      body,
      { is_filter: true }
    );
  }

  getCustomers<T = any>(body: ITagRequest) {
    return this.apiService.post<IApiResponse<{ Customers: any[]; meta: any }>>(
      this.prefixPath + '/customers/findAll',
      body,
      { is_filter: true }
    );
  }

  getGiftCardIssuers() {
    return this.apiService.post<any[]>(
      this.prefixPath + '/api/companies/giftcard-issuers/v1',
      {},
      { is_filter: true }
    );
  }

  getPaymentMethods() {
    return this.apiService.post<IApiResponse>(
      this.prefixPath + '/PaymentMethods/findAll',
      {},
      { is_filter: true }
    );
  }

  getGCCompanySitesHierarchy() {
    return this.apiService.post<any[]>(
      this.prefixPath + '/api/sites/gc-company-sites-hierarchy/v1',
      {},
      { is_filter: true }
    );
  }

  getAdjustments(body: ITagRequest) {
    return this.apiService.post<IReportResponse>(
      this.prefixPath + '/api/adjustments/list/v1',
      body,
      { is_filter: true }
    );
  }

  getSuppliers() {
    return this.apiService.post<IApiResponse<{ Suppliers: any[]; meta: any }>>(
      this.prefixPath + '/Suppliers/findAll',
      {},
      { is_filter: true }
    );
  }

  searchCrmNextActions(body: ITagRequest) {
    return this.apiService.post(
      this.prefixPath + '/api/crm-next-actions/list/v1',
      body,
      { is_filter: true }
    );
  }

  searchCrmChannel(body: ITagRequest) {
    return this.apiService.post(
      this.prefixPath + '/api/crm-social-channels/list/v1',
      body,
      { is_filter: true }
    );
  }

  getSiteDetail(body: { id: string }) {
    return this.apiService.post<{ rows: any[]; data: any }>(
      this.prefixPath + '/api/sites/detail/v1',
      body,
      { is_filter: true }
    );
  }

  getDisplayList(body: IStatisticsReportRequest) {
    return this.apiService.post<IReportResponse>(
      `/api/reference/displays`,
      body,
      { is_filter: true }
    );
  }

  getSurveyQuestions() {
    return this.apiService.post<any>(
      `${getReferenceEndpoint(2)}/api/survey-screen/list/v1`,
      {},
      { is_filter: true }
    );
  }

  getSites(body: { include_inactive: boolean; ignore_accessibility: boolean }) {
    return this.apiService.post<IApiResponse<{ Sites: any[]; meta: any }>>(
      this.prefixPath + `/sites/findAll`,
      body,
      { is_filter: true }
    );
  }

  getProductCategories<T = any>(body: any) {
    return this.apiService.post<IApiResponse<{ ProductCategories: T[]; meta: any }>>(
      this.prefixPath + `/ProductCategories/findAll`,
      body,
      { is_filter: true }
    );
  }

  getProductCategoriesByIds(ids: string[]) {
    return this.apiService.post<IApiResponse<{ ProductCategories: any[]; meta: any }>>(
      this.prefixPath + `/ProductCategories/by-ids`,
      {
        params: {
          ids: ids.join(','),
        },
      },
      { is_filter: true }
    );
  }

  getRoles(body: any) {
    return this.apiService.post<IApiResponse<{ roles: any[]; meta: any }>>(
      this.prefixPath + `/Roles/findAll`,
      body,
      { is_filter: true }
    );
  }
}