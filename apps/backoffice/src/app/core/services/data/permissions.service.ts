import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IReportResponse } from '@bo/core/models';
import { getNewsEndpoint } from '@bo/core/services/data/constants/end-points';
import { environment } from 'apps/backoffice/src/environments/environment';
import { INewsCategory, IPost } from 'libs/models-v1/src/lib/news';
import { ApiService } from '../api/api.services';
import { catchError, map } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) { }

  getPermissionsToSetRole(body: any): Observable<any> {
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
      }/Permissions/findAllPermissionsToSetRole?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body, { is_filter: true })
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          console.error('Error in getPermissions:', error);
          return throwError(() => new Error('Failed to fetch Permissions'));
        })
      );
  }

  getPermissionsOfModule(body: any): Observable<any> {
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
      }/Permissions/getPermissionsOfModule?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body)
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          return throwError(() => new Error('Failed to fetch Permissions'));
        })
      );
  }


  getPermissions(body: any): Observable<any> {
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
      }/Permissions/findAll?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body)
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          console.error('Error in getPermissions:', error);
          return throwError(() => new Error('Failed to fetch Permissions'));
        })
      );
  }

  getPermissionsByModule(body: any): Observable<any> {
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
      }/Permissions/findAllByModule?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body)
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          console.error('Error in getPermissions:', error);
          return throwError(() => new Error('Failed to fetch Permissions'));
        })
      );
  }


  CreatePermission<T>(body) {
    const { id, ...rest } = body;
    return this.http.post<{ newSiteGroups: T }>(`${this.prefixPath}/Permissions/create`, rest);
  }

  updatePermission<T>(id: string, body: any) {
    return this.apiService.patch<T>(`${this.prefixPath}/Permissions/${id}`, body);
  }
}