import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IApiResponse } from '@bo/core/models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CustomerSevice {
  private prefixPath = `${environment.apiUrl}/Customers`;

  constructor(private http: HttpClient) {}
  findOne(id: string): Observable<any> {
    const url = `${this.prefixPath}/findOne/${id}`;
    return this.http.post<IApiResponse<{ Customer: any }>>(url, {}).pipe(
      map(res => {
        if (res && res.data && res.data.Customer) {
          return res.data.Customer;
        }
        return null;
      }),
    );
  }
}
