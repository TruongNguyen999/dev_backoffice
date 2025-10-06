import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserInfo, UserProfile } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ApiService } from '../api/api.services';
import { NzMessageService } from 'ng-zorro-antd';
import { TranslocoService } from '@ngneat/transloco';
import ErrorHandlerCustom from '@bo/core/http/error-handler-custom.intercepter';
export interface ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
@Injectable({
  providedIn: 'root',
})
export class UserService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient, private apiService: ApiService, private message: NzMessageService, private transloco: TranslocoService,) { }

  getUserInfo({ group = 'bepos' }: { group: string }) {
    return this.http.get<UserInfo>(this.prefixPath + '/user/info', {
      params: { group },
    });
  }
  getUerInfor(body: { id: string }) {
    return this.http.get(this.prefixPath + `/user/findInfor/${body.id}`, {});
  }
  getUserprofile() {
    return this.http.post<UserProfile>(
      this.prefixPath + '/employee/api/employees/profile/v1',
      null,
    );
  }

  updateUserProfile(body) {
    return this.http.post(this.prefixPath + '/employee/api/employees/profile/update/v1', body);
  }

  getUsersV2(param: any): Observable<IApiResponse<any>> {
    return this.http.post<IApiResponse<any>>(
      `${this.prefixPath}/user/findAllV2`,
      param
    );
  }

  getUsers(param: any): Observable<IApiResponse<any>> {
    let params = new HttpParams();

    if (param.search) {
      params = params.set('search', param.search);
    }
    if (param.page) {
      params = params.set('page', param.page.toString());
    }
    if (param.limit) {
      params = params.set('limit', param.limit.toString());
    }

    return this.http.get<IApiResponse<any>>(
      `${this.prefixPath}/user/findAll`,
      { params }
    );
  }

  createUser<T = any>(data: any) {
    const urlWithParams = `${this.prefixPath}/user/create`;
    return this.apiService.post<IApiResponse<{ result: T[]; meta: any }>>(urlWithParams,{ data }).pipe(
      tap((response) => {
        return response;
      }),
      catchError((error) => {
        const { message } = ErrorHandlerCustom(error);
        this.message.error(message || this.transloco.translate('errors.save_failed'));
        return throwError(() => error);
      })
    );
  }

  updateUser(id: string, body: any) {
    return this.http.patch<IApiResponse>(this.prefixPath + `/user/update/${id}`, body);
  }

  getUserDetailsV1(id) {
    console.log('id', id);
    return this.http.post(this.prefixPath + `/user/findOne/${id}`, {});
  }


  getUserDetails(id) {
    console.log('id', id);
    return this.http.post<IApiResponse<{ role: any }>>(this.prefixPath + `/Employees/findOne/${id}`, {});
  }

  deleteUser(id) {
    return this.http.delete(this.prefixPath + `/user/${id}`);
  }

  deleteRoles<T>(id: string): Observable<IApiResponse<{ newSiteGroups: T }>> {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/${id}`);
  }

  changePassword(userId: string, dto: ChangePasswordDto): Observable<any> {
    console.log('payload', dto); // Log the full DTO
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}`,
    });
    return this.http.post(`${this.prefixPath}/user/changePassword/${userId}`, dto, { headers });
  }


  me(): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}`,
    });
    return this.http.post<any>(`${this.prefixPath}/auth/me`, {}, { headers });
  }

  getRegistrations(param: any): Observable<IApiResponse<any>> {
    let params = new HttpParams();

    if (param.page) {
      params = params.set('page', param.page.toString());
    }
    if (param.limit) {
      params = params.set('limit', param.limit.toString());
    }
    if (param.search) {
      params = params.set('search', param.search);
    }

    if (param.status) {
      params = params.set('status', param.status);
    }

    return this.http.get<IApiResponse<any>>(
      `${this.prefixPath}/registrations/findAll`,
      { params }
    );
  }
}