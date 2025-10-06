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
export class IndustryService {
    private prefixPath = `${environment.apiUrl}`;
    private baseUrl = `${this.prefixPath}/industry-product-groups`;
    private productBaseUrl = `${this.prefixPath}/industry-products`;
    private unitBaseUrl = `${this.prefixPath}/industry-units`;
    private taxBaseUrl = `${this.prefixPath}/industry-taxes`;
    constructor(private http: HttpClient) { }

    getList<T = any>(body: any) {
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

        const urlWithParams = `${this.baseUrl
            }/findAll?${queryParams.toString()}`;

        return this.http.get<IApiResponse>(
            urlWithParams,
            {},
        );
    }

    getById<T = any>(id: string) {
        const url = `${this.baseUrl
            }/findOne/${id}`;
        return this.http.get<IApiResponse<{ data: T }>>(
            url,
            {},
        );
    }

    create<T = any>(body: any) {
        return this.http.post<IApiResponse<{ data: T }>>(
            this.baseUrl + '/create',
            body,
        );
    }

    importProductGroups<T = any>(body: any) {
        return this.http.post<IApiResponse<any>>(
            this.baseUrl + '/import',
            {
                list: body
            },
        );
    }

    importProducts<T = any>(body: any) {
        return this.http.post<IApiResponse<any>>(
            this.productBaseUrl + '/import',
            {
                list: body
            },
        );
    }

    update<T = any>(id: string, body: any) {
        return this.http.put<IApiResponse<{ data: T }>>(
            this.baseUrl + `/${id}`,
            body,
        );
    }

    getOptions<T = any>(queryParams?: Record<string, any>) {
        const url = `${this.baseUrl}/options`;

        return this.http.get<IApiResponse>(url, {
            params: queryParams,
        });
    }


    getUnitOptions<T = any>(queryParams?: Record<string, any>) {
        const url = `${this.unitBaseUrl}/options`;
        return this.http.get<IApiResponse>(url, { params: queryParams });
    }

    getTaxOptions<T = any>(queryParams?: Record<string, any>) {
        const url = `${this.taxBaseUrl}/options`;
        return this.http.get<IApiResponse>(url, { params: queryParams });
    }


    confirmInspect(id: string): Observable<IApiResponse<any>> {
        const url = `${this.baseUrl}/inspect/confirm/${id}`;
        return this.http.post<IApiResponse<any>>(url, {});
    }

    cancelInspect(id: string): Observable<IApiResponse<any>> {
        const url = `${this.baseUrl}/inspect/cancel/${id}`;
        return this.http.post<IApiResponse<any>>(url, {});
    }

    bulkConfirmInspect(ids: string[]): Observable<IApiResponse<any>> {
        const url = `${this.baseUrl}/inspect/bulk-confirm`;
        return this.http.post<IApiResponse<any>>(url, { ids });
    }

    bulkCancelInspect(ids: string[]): Observable<IApiResponse<any>> {
        const url = `${this.baseUrl}/inspect/bulk-cancel`;
        return this.http.post<IApiResponse<any>>(url, { ids });
    }


    remove(id: string): Observable<any> {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }

    // Industry Product methods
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

        const urlWithParams = `${this.productBaseUrl}/findAll?${queryParams.toString()}`;

        return this.http.get<IApiResponse>(
            urlWithParams,
            {},
        );
    }

    getProductById<T = any>(id: string) {
        const url = `${this.productBaseUrl}/findOne/${id}`;
        return this.http.get<IApiResponse<{ data: T }>>(
            url,
            {},
        );
    }

    createProduct<T = any>(body: any) {
        return this.http.post<IApiResponse<{ data: T }>>(
            this.productBaseUrl + '/create',
            body,
        );
    }

    updateProduct<T = any>(id: string, body: any) {
        return this.http.put<IApiResponse<{ data: T }>>(
            this.productBaseUrl + `/${id}`,
            body,
        );
    }

    removeProduct(id: string): Observable<any> {
        return this.http.delete(`${this.productBaseUrl}/${id}`);
    }

    confirmInspectProduct(id: string): Observable<IApiResponse<any>> {
        const url = `${this.productBaseUrl}/inspect/confirm/${id}`;
        return this.http.post<IApiResponse<any>>(url, {});
    }

    cancelInspectProduct(id: string): Observable<IApiResponse<any>> {
        const url = `${this.productBaseUrl}/inspect/cancel/${id}`;
        return this.http.post<IApiResponse<any>>(url, {});
    }

    bulkConfirmInspectProduct(ids: string[]): Observable<IApiResponse<any>> {
        const url = `${this.productBaseUrl}/inspect/bulk-confirm`;
        return this.http.post<IApiResponse<any>>(url, { ids });
    }

    bulkCancelInspectProduct(ids: string[]): Observable<IApiResponse<any>> {
        const url = `${this.productBaseUrl}/inspect/bulk-cancel`;
        return this.http.post<IApiResponse<any>>(url, { ids });
    }

    // Industry Unit methods
    getUnitList<T = any>(body: any) {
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

        const urlWithParams = `${this.unitBaseUrl}/findAll?${queryParams.toString()}`;

        return this.http.get<IApiResponse>(
            urlWithParams,
            {},
        );
    }

    getUnit<T = any>(id: string) {
        const url = `${this.unitBaseUrl}/findOne/${id}`;
        return this.http.get<IApiResponse>(
            url,
            {},
        );
    }

    createUnit<T = any>(body: any) {
        return this.http.post<IApiResponse<{ data: T }>>(
            this.unitBaseUrl + '/create',
            body,
        );
    }

    updateUnit<T = any>(id: string, body: any) {
        return this.http.put<IApiResponse<{ data: T }>>(
            this.unitBaseUrl + `/${id}`,
            body,
        );
    }

    removeUnit(id: string): Observable<any> {
        return this.http.delete(`${this.unitBaseUrl}/${id}`);
    }

    importUnits<T = any>(body: any) {
        return this.http.post<IApiResponse<any>>(
            this.unitBaseUrl + '/import',
            {
                list: body
            },
        );
    }

    // Industry Tax methods
    getTaxList<T = any>(body: any) {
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

        const urlWithParams = `${this.taxBaseUrl}/findAll?${queryParams.toString()}`;

        return this.http.get<IApiResponse>(
            urlWithParams,
            {},
        );
    }

    getTax<T = any>(id: string) {
        const url = `${this.taxBaseUrl}/findOne/${id}`;
        return this.http.get<IApiResponse>(
            url,
            {},
        );
    }

    createTax<T = any>(body: any) {
        return this.http.post<IApiResponse<{ data: T }>>(
            this.taxBaseUrl + '/create',
            body,
        );
    }

    updateTax<T = any>(id: string, body: any) {
        return this.http.put<IApiResponse<{ data: T }>>(
            this.taxBaseUrl + `/${id}`,
            body,
        );
    }

    removeTax(id: string): Observable<any> {
        return this.http.delete(`${this.taxBaseUrl}/${id}`);
    }

    importTaxes<T = any>(body: any) {
        return this.http.post<IApiResponse<any>>(
            this.taxBaseUrl + '/import',
            {
                list: body
            },
        );
    }


    exportIndustryProductGroupToExcel(body: any): Observable<Blob> {
        return this.http.post(`${this.baseUrl}/export-excel`, body, {
            responseType: 'blob',
        });
    }

    exportIndustryProductToExcel(body: any): Observable<Blob> {
        return this.http.post(`${this.productBaseUrl}/export-excel`, body, {
            responseType: 'blob',
        });
    }
}
