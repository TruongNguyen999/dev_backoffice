import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFireFunctions } from '@angular/fire/functions';
import { IStatisticsReportRequest, Brand, BrandHierarchy } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BrandService {
  private prefixPath = `${environment.apiUrl}`;
  private readonly getBrandsByCompanyIdFn: <T> (data: any) => Observable<T>;

  constructor(
    private fns: AngularFireFunctions,
    private http: HttpClient
  ) {
    this.getBrandsByCompanyIdFn = fns.httpsCallable('getBrandsByCompanyId');
  }

 
  getAllBrand(body) {
    //return this.http.post<IReportResponse<{ id: string, name: string, address: string, active: boolean }>>(`${this.prefixPath}/search`, body);
    return this.http.post<IApiResponse<{ Brands: BrandHierarchy[] }>>(`${this.prefixPath}/Brands/findAll`, body);
  }

 
}
