import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '../../models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BrandService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  getBrands<T = any>(body: any) {
    return this.http.post<IApiResponse<{ Brands: T[]; meta: any }>>(
      this.prefixPath + '/Brands/findAll',
      body,
    );
  }

  getBrandAll<T>(id) {
    return this.http.post<IApiResponse<{ Site: T }>>(`${this.prefixPath}/Brands/findOne/${id}`, {});
  }
  getBrand<T>(params: any) {
    const url = this.prefixPath + `/Brands/findOne/${params.id}`;
    return this.http.post<IApiResponse<{ Brand: T }>>(url, params);
  }
  uploadFile(formData: FormData): Observable<any> {
    return this.http.post('/FileUpload/upload', formData); // Adjust endpoint as needed
  }
  // createBrand(params?: any) {
  //   const url = this.prefixPath + `/Brands/create`;
  //   return this.http.post<IApiResponse>(url, params);
  // }

  // updateBrand(id: string, body: any) {
  //   const url = this.prefixPath + `/Brands/${id}`;
  //   return this.http.patch<IApiResponse>(url, body);
  // }
  createBrand<T>(body) {
    const { id, ...rest } = body;
    return this.http.post<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/Brands/create`, rest);
  }

  updateBrand<T>(id, body) {
    return this.http.patch<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/Brands/${id}`, body);
  }
  deleteBrand(id: string) {
    const url = this.prefixPath + `/Brands/${id}`;
    return this.http.delete<any>(url, {});
  }
}
