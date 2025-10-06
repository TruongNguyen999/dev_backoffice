import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { StorageService } from '../storage.service';
import { Observable } from 'rxjs';
import { IApiResponse } from '@bo/core/models';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private storage: StorageService) {}

  registerRequest(payload: any): Observable<IApiResponse<any>> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    const url = `${this.prefixPath}/auth/register-request`;
    console.log('API URL:', url);
    console.log('Payload:', payload);
    console.log('Headers:', headers);
    return this.http.post<IApiResponse<any>>(url, payload, { headers }).pipe(
      map(response => {
        console.log('Raw API response:', response);
        return response;
      }),
      catchError(err => {
        console.error('Network error in AuthService:', err);
        throw err;
      }),
    );
  }

  approveRegisterRequest(payload: {
    user_id: string;
    otp: string;
    new_password: string;
  }) {
    const url = `${this.prefixPath}/auth/approve-register`;
    return this.http.post<IApiResponse<any>>(url, payload).pipe(
      map(res => res),
      catchError(err => {
        console.error('Approve Register Error:', err);
        throw err;
      }),
    );
  }

  resendOtp(email: string) {
    const url = `${this.prefixPath}/auth/resend-otp`;
    return this.http.post<IApiResponse<any>>(url, { email }).pipe(
      map(res => res),
      catchError(err => {
        console.error('Resend OTP Error:', err);
        throw err;
      }),
    );
  }

  adminCreateCustomer(payload: any): Observable<IApiResponse<any>> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return this.http.post<IApiResponse<any>>(
      `${this.prefixPath}/auth/admin-create-customer`,
      payload,
      { headers },
    );
  }

  updateUser(id: string, payload: any): Observable<IApiResponse<any>> {
    return this.http.patch<IApiResponse<any>>(
      `${this.prefixPath}/user/update/${id}`,
      payload,
    );
  }

  findOne(id: string): Observable<IApiResponse<any>> {
    return this.http.get<IApiResponse<any>>(`${this.prefixPath}/user/${id}`);
  }
}
