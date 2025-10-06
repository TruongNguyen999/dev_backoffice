import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';

interface RegisterRequestBody {
  email: string;
  phone: string;
  password: string;
  company_name: string;
  address: string;
  subdomain: string;
  industry: string;
  business_type: string;
  first_name: string;
  mid_name?: string;
  last_name: string;
  license_file?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SignUpService {
  private prefixPath = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  register(data: RegisterRequestBody): Observable<any> {
    return this.http.post<any>(`${this.prefixPath}/register-request`, data);
  }

  approveRegister(payload: {
    user_id: string;
    otp: string;
    new_password: string;
  }): Observable<any> {
    return this.http.post(`${this.prefixPath}/approve-register`, payload);
  }

  resendOtp(email: string): Observable<any> {
    return this.http.post(`${this.prefixPath}/resend-otp`, { email });
  }
}
