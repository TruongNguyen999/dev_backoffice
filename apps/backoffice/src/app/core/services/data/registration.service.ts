import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getRegistrations(params: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/registrations/findAll`, { params });
  }

  getRegistration(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/registrations/findOne/${id}`);
  }

  getSubscriptionChangeLogs(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/registrations/subscriptions/${id}/change-logs`);
  }

  activateRegistration(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrations/active/${id}`, {});
  }

  createRegistration(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrations/create`, data);
  }

  updateRegistration(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/registrations/update/${id}`, data);
  }

  deactivateRegistration(id: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrations/inactive/${id}`, {});
  }

  resetPassword(id: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrations/reset-password/${id}`, { password });
  }
}