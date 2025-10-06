import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '../../models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TaxService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

 getTaxs(param: any): Observable<IApiResponse<any>> {
    let params = new HttpParams();

  if (param && param.search) {
  params = params.set('search', param.search);
}
    if (param && param.page) {
      params = params.set('page', param.page.toString());
    }
    if (param && param.limit) {
      params = params.set('limit', param.limit.toString());
    }
   

    console.log('getTaxs params', params.toString());

    return this.http.post<IApiResponse<any>>(
      `${this.prefixPath}/Taxs/findAll`,
      null,
      { params }
    );
  }
  // getTax(id: any) {
  //   const url = this.prefixPath + `/Taxs/findOne/${id}`;
  //   return this.http.post<any>(url, id);
  // }
  getTax<T>(id: string): Observable<any> {
    return this.http.post<any>(`${this.prefixPath}/Taxs/findOne/${id}`, {});
  }
  registerCustomer(payload: any): Observable<IApiResponse<any>> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    const url = `${this.prefixPath}/auth/registerCustomer`;
    console.log('API URL:', url);
    console.log('Payload:', payload);
    console.log('Headers:', headers);
    return this.http.post<IApiResponse<any>>(url, payload, { headers }).pipe(
      map(response => {
        console.log('Raw API response:', response);
        return response;
      })
    );
  }
  createTax(params?: any) {
    console.log('createTax params', params);
    const url = this.prefixPath + `/Taxs/create`;
    return this.http.post<{ id: string }>(url, params);
  }

  updateTax(id: string, body: any) {
    const url = this.prefixPath + `/Taxs/${id}`;
    return this.http.patch<{ id: string }>(url, body);
  }

  deleteTaxs(ids: string) {
    const url = this.prefixPath + `/Taxs/removeMany/`;
    return this.http.post<any>(url, ids);
  }

    removeTax<T>(id: string): Observable<IApiResponse<{ newSiteGroups: T }>> {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/Taxs/${id}`);
  }
}
