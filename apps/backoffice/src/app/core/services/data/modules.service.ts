import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IReportResponse } from '@bo/core/models';
import { getNewsEndpoint } from '@bo/core/services/data/constants/end-points';
import { environment } from 'apps/backoffice/src/environments/environment';
import { INewsCategory, IPost } from 'libs/models-v1/src/lib/news';
import { ApiService } from '../api/api.services';
import { catchError, map } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { cleanObject } from '@bo/core/utils/app';

@Injectable({
  providedIn: 'root'
})
export class ModuleService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) { }

  getModules(body: any): Observable<any> {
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
      }/Modules/findAll?${queryParams.toString()}`;

    return this.apiService.post<any>(`${urlWithParams}`, body)
      .pipe(
        map((response: any) => {
          if (response && response.data) {
            return response.data;
          }
          return [];
        }),
        catchError((error) => {
          console.error('Error in getModules:', error);
          return throwError(() => new Error('Failed to fetch modules'));
        })
      );
  }

  getRoleById<T>(roleId: string, body: any) {
    body = cleanObject(body);
    return this.apiService.get<any>(`${this.prefixPath}/Roles/${roleId}/menu-features?`, { params: body });
  }
  getRoleFindOne<T>(id: string) {
    return this.apiService.post<any>(`${this.prefixPath}/Roles/findOne/${id}`);
  }

  createRole<T>(body) {
    const { id, ...rest } = body;
    return this.apiService.post<T>(`${this.prefixPath}/Roles/create`, rest);
  }

  CreateModule<T>(body) {
    const { id, ...rest } = body;
    return this.apiService.post<T>(`${this.prefixPath}/Modules/create`, rest);
  }

  updateModule<T>(id: string, body: any) {
    return this.apiService.patch<T>(`${this.prefixPath}/Modules/${id}`, body);
  }

  updateRole<T>(id: string, body) {
    const { id: bodyId, ...rest } = body; // Remove id from body if present
    return this.apiService.patch<T>(`${this.prefixPath}/Roles/${id}`, rest);
  }

  updateModulePermissions(code: string, data: { permissions: string[] }): Observable<any> {
    return this.http.put(`${this.prefixPath}/${code}/permissions`, data);
  }

  updateRoleModulePermission<T>(id: string, body) {
    const { id: bodyId, ...rest } = body; // Remove id from body if present
    return this.apiService.patch<any>(`${this.prefixPath}/permissions/${id}/updateRoleModulePermission`, rest);
  }
  getPermissions<T>(params) {
    let {module_id, sub_module_id, role_id} = params;
    if(!role_id) role_id = '';
    return this.http.post(`${this.prefixPath}/permissions/findAll?module_id=${module_id}&sub_module_id=${sub_module_id}&role_id=${role_id}`, {});
  }

  updatedPermissions<T>(roleId: string, body) {
     body = cleanObject(body);
    return this.http.post(`${this.prefixPath}/Roles/${roleId}/grant-permissions-module`, body);
  }
  createPermissions<T>(body) {
     body = cleanObject(body);
    return this.http.post(`${this.prefixPath}/Roles/create-permissions-module`, body);
  }
}
