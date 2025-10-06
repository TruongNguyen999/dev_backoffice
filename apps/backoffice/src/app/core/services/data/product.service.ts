import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ISearchRequestBody } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { IExportRequestBody } from './models/export-vm';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(private http: HttpClient) {}

  getProductList<T = any>(body: any) {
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
    }/Products/findAll?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ Products: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getProduct4SaleList<T = any>(body: any) {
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
    }/Products/findAll4Sale?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ Products: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getProductDetail(body: { id: string; site_id: string }) {
    const headers = new HttpHeaders().set('x-site-id', body.site_id);
    return this.http.post<IApiResponse>(
      this.prefixPath + `/Products/findOne/${body.id}`,
      body,
      { headers },
    );
  }

  getProductsByIds(ids: string[]) {
    if (!ids || ids.length === 0) return of([]);
    return this.http.get<[]>(`/api/reference/products/by-ids`, {
      params: {
        ids: ids.join(','),
      },
    });
  }

  createProduct<T = any>(body: any) {
    let firstSiteId = null;
    let headers = new HttpHeaders();
    if (
      body &&
      body.product &&
      Array.isArray(body.product.available_at_sites) &&
      body.product.available_at_sites.length > 0
    ) {
      firstSiteId = body.product.available_at_sites[0];
      if (firstSiteId) headers.set('x-site-id', firstSiteId);
    }
    return this.http.post<IApiResponse<{ product: any; meta: any }>>(
      this.prefixPath + '/Products/create',
      body,
      { headers },
    );
  }

  updateProduct<T = any>(id: string, body: any) {
    let headers = new HttpHeaders();
    if (
      body &&
      body.product &&
      Array.isArray(body.product.available_at_sites) &&
      body.product.available_at_sites.length > 0
    ) {
      const firstSiteId = body.product.available_at_sites[0];
      if (firstSiteId) headers.set('x-site-id', firstSiteId);
    }
    return this.http.patch<IApiResponse<{ updatedProduct: any; meta: any }>>(
      this.prefixPath + `/Products/update/${id}`,
      body,
      { headers },
    );
  }

  removeProduct<T = any>(id: string) {
    return this.http.delete<IApiResponse<{ deletedProduct: any; meta: any }>>(
      this.prefixPath + `/Products/${id}`,
      {},
    );
  }

  importProduct<T = any>(
    body: any,
    headers: { [key: string]: string } = {},
  ): Observable<IApiResponse<{ newProduct: any[]; meta: any }>> {
    const httpHeaders = new HttpHeaders(headers);
    return this.http.post<IApiResponse<{ newProduct: any[]; meta: any }>>(
      `${this.prefixPath}/Products/importExcel`,
      body,
      { headers: httpHeaders },
    );
  }

  getProductCategories<T = any>(body: ISearchRequestBody) {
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
    }/ProductCategories/findAll?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ ProductCategories: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getProductCategoriesDetail<T = any>(id: string) {
    return this.http.post<IApiResponse<{ ProductCategory: any[]; meta: any }>>(
      this.prefixPath + `/ProductCategories/findOne/${id}`,
      {},
    );
  }

  getProductCategoriesByIds(ids: string[]) {
    return this.http.get<IApiResponse<{ ProductCategories: any[]; meta: any }>>(
      `/ProductCategories/by-ids`,
      {
        params: {
          ids: ids.join(','),
        },
      },
    );
  }

  createProductCategories<T = any>(body: any) {
    return this.http.post<
      IApiResponse<{ newProductCategory: any[]; meta: any }>
    >(this.prefixPath + '/ProductCategories/create', body);
  }

  updateProductCategories<T = any>(id: string, body: any) {
    return this.http.patch<
      IApiResponse<{ updatedProductCategory: any; meta: any }>
    >(this.prefixPath + `/ProductCategories/${id}`, body);
  }

  removeProductCategories<T = any>(id: string) {
    return this.http.delete<IApiResponse<{ Products: any[]; meta: any }>>(
      this.prefixPath + `/ProductCategories/${id}`,
      {},
    );
  }

  getProductAttributes<T = any>(body: ISearchRequestBody) {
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
    }/ProductAttributes/findAll?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ ProductAttributes: T[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  getProductAttributesDetail<T = any>(id: string) {
    return this.http.post<IApiResponse<{ ProductAttribute: any; meta: any }>>(
      this.prefixPath + `/ProductAttributes/findOne/${id}`,
      {},
    );
  }

  getProductAttributesByIds(ids: string[]) {
    return this.http.get<IApiResponse<{ ProductAttributes: any[]; meta: any }>>(
      `/ProductAttributes/by-ids`,
      {
        params: {
          ids: ids.join(','),
        },
      },
    );
  }

  createProductAttributes<T = any>(body: any) {
    return this.http.post<
      IApiResponse<{ newProductAttribute: any[]; meta: any }>
    >(this.prefixPath + '/ProductAttributes/create', body);
  }

  updateProductAttributes<T = any>(id: string, body: any) {
    return this.http.patch<
      IApiResponse<{ updatedProductAttribute: any; meta: any }>
    >(this.prefixPath + `/ProductAttributes/${id}`, body);
  }

  removeProductAttributes<T = any>(id: string) {
    return this.http.delete<
      IApiResponse<{ ProductAttributes: any[]; meta: any }>
    >(this.prefixPath + `/ProductAttributes/${id}`, {});
  }

  downloadProductList(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/products/download', body, {
      responseType: 'blob',
    });
  }

  getAllProduct(body) {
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
    }/Products/findAll?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ Products: any[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }
  getAll4Sale(body) {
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
    }/Products/findAll4Sale?${queryParams.toString()}`;

    return this.http.post<IApiResponse<{ Products: any[]; meta: any }>>(
      urlWithParams,
      {},
    );
  }

  findAll4Sale(
    body: any,
    // siteId: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];
    // const headers = new HttpHeaders({
    //   'x-site-id': siteId,
    // });
    console.log('nhut truong', body, queryParams );
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Products/findAll${queryString}`;
    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Products)
            ? res.data.Products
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
  getAll(
    body: any,
    // siteId: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];
    // const headers = new HttpHeaders({
    //   'x-site-id': siteId,
    // });
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Products/findAll${queryString}`;
    return this.http.post<any>(url, body).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Products)
            ? res.data.Products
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

  getList(
    body: any,
    siteId: string,
    queryParams: {
      page?: number;
      limit?: number;
      search?: string;
    },
  ): Observable<{ rows: any[]; meta: any }> {
    // Tạo query string thủ công (Node 12 không dùng URLSearchParams)
    let queryString = '';
    const parts: string[] = [];
    const headers = new HttpHeaders({
      'x-site-id': siteId,
    });
    if (queryParams.limit != null)
      parts.push('limit=' + encodeURIComponent(queryParams.limit));
    if (queryParams.page != null)
      parts.push('page=' + encodeURIComponent(queryParams.page));
    if (queryParams.search)
      parts.push('search=' + encodeURIComponent(queryParams.search));
    if (parts.length > 0) {
      queryString = '?' + parts.join('&');
    }

    const url = `${this.prefixPath}/Products/findAll${queryString}`;
    return this.http.post<any>(url, body, { headers }).pipe(
      map(res => {
        const rows =
          res && res.data && Array.isArray(res.data.Products)
            ? res.data.Products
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
}
