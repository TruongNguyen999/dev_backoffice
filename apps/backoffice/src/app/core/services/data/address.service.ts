import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private apiUrl = 'https://provinces.open-api.vn/api';

  constructor(private http: HttpClient) {}

  getProvinces(): Observable<{ code: string; name: string }[]> {
    return this.http.get<any[]>(`${this.apiUrl}/?depth=1`).pipe(
      map(data => data.map(item => ({ code: item.code.toString(), name: item.name }))),
      catchError(error => {
        console.error('API Error - Provinces:', error);
        return throwError(() => new Error('Failed to load provinces'));
      })
    );
  }

  getDistricts(provinceCode: string): Observable<{ code: string; name: string }[]> {
    return this.http.get<any>(`${this.apiUrl}/p/${provinceCode}?depth=2`).pipe(
      map(data => data.districts.map(item => ({ code: item.code.toString(), name: item.name }))),
      catchError(error => {
        console.error('API Error - Districts:', error);
        return throwError(() => new Error('Failed to load districts'));
      })
    );
  }

  getWards(districtCode: string): Observable<{ code: string; name: string }[]> {
    return this.http.get<any>(`${this.apiUrl}/d/${districtCode}?depth=2`).pipe(
      map(data => data.wards.map(item => ({ code: item.code.toString(), name: item.name }))),
      catchError(error => {
        console.error('API Error - Wards:', error);
        return throwError(() => new Error('Failed to load wards'));
      })
    );
  }
}