import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Employee } from '@bepos/models-v1';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../api/api.services';
@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private prefixPath = `${environment.apiUrl}/Employees`;

  constructor(private http: HttpClient, private apiService: ApiService) { }

  getAllEmployees<T = any>(body: any, is_filter: boolean = false) {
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
      }/findAll?${queryParams.toString()}`;

    return this.apiService.post<
      IApiResponse<{
        Employees: any[];
        result: T[];
        meta: any;
      }>
    >(urlWithParams, body, { is_filter });
  }

  findOne(id: string): Observable<any> {
    return this.http
      .post<IApiResponse<{ Employee: any }>>(
        `${this.prefixPath}/findOne/${id}`,
        {},
      )
      .pipe(
        map(res => {
          if (res && res.data && res.data.Employee) {
            return res.data.Employee;
          }
          return null;
        }),
      );
  }

  /**
   * Gets the list of sites
   * @returns Observable with sites data
   */
  getSites() {
    return this.http.post<IApiResponse<{ Sites: any[] }>>(
      `${environment.apiUrl}/Sites/findAll`,
      {},
    );
  }
}
