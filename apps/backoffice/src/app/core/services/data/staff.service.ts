import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ICommission, IPayroll, IRole } from '@bepos/models-v1';
import { IApiResponse, IReportResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { from } from 'rxjs';
import { ApiService } from '@bo/core/services/api/api.services';
import { cleanObject } from '@bo/core/utils/app';

@Injectable({
  providedIn: 'root',
})
export class StaffService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(
    private http: HttpClient,
    private apiService: ApiService, // Inject ApiService
  ) {
  }

  getStaffList<T = any>(body) {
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
      }/Employees/findAll?${queryParams.toString()}`;
    return this.http.post<IApiResponse<{ Employees: any[], meta: any }>>(urlWithParams, body);
  }

  downloadStaffList(body: any) {
    //this.prefixPath + '/api/employees/search/download/v1'
    return this.http.post(this.prefixPath + '/employees/download', body, { responseType: 'blob' });
  }

  updateAccountStatus(body: { id: string, disable: boolean }) {
    return this.http.post(this.prefixPath + '/user/status/update/v1', body);
  }

  getAccountDetail(body: { id: string }) {
    return this.apiService.post(this.prefixPath + `/user/findOne/${body.id}`, {});
  }

  createStaffAccount(body: {
    id: string;
    email: string;
    phone: string;
    password: string;
    role_ids: string[],
    employee_id: string,
    is_verified:boolean,
  }) {
    return this.http.post(this.prefixPath + '/user/create', body);
  }

  getStaffDetail(id) {
    return this.http.post<IApiResponse<{ Employee: any }>>(this.prefixPath + `/Employees/findOne/${id}`, {});
  }

  createStaff<T>(body) {
    return this.http.post<IApiResponse<{ Employee: T }>>(this.prefixPath + `/Employees/create`, body);
  }

  editStaff<T>(body) {
    const { id, ...rest } = body;
    return this.http.patch<IApiResponse<{ updatedEmployee: T }>>(this.prefixPath + `/Employees/${id}`, rest);
  }

  sendPasswordResetEmail(body: { email: string }) {
    //return from(this.firebaseAuth.auth.sendPasswordResetEmail(body.email));
  }

  getModules(body: any) {
    return this.http.post<IApiResponse<{ Modules: any[] }>>(this.prefixPath + '/Modules/findAll', body);    
  }

  getPermissions(body: any) {
    return this.http.post<IApiResponse<{ Permissions: any[] }>>(this.prefixPath + '/Permissions/findAll', body);    
  }

  // getRoles(body: any) {

  //   return this.http.post<IApiResponse<{ roles: any[], meta: any }>>(this.prefixPath + '/Roles/findAll', body);    
  // }

  getRoles(params: any, body: any = {}) {
    // params = cleanObject(params);
    return this.http.post<IApiResponse<{ roles: any[], meta: any }>>(this.prefixPath + '/Roles/findAll', body, { params });
  }

  getRolePermissions(roleId: string, body: any) {
    return this.http.post<IApiResponse<{ Permissions: any[], meta: any  }>>(this.prefixPath + `/Roles/findPermissionsForRole/${roleId}`, body);    
  }
  
  assignPermissionsToRole(body: any) {
    return this.http.post<IApiResponse<{ role_permissions: any[], meta: any  }>>(this.prefixPath + `/Roles/assignPermissionsToRole`, body);    
  }
  removeRolePermission(body: any) {
    return this.http.delete<IApiResponse<{ role_permissions: any[], meta: any  }>>(this.prefixPath + `/Roles/removeRolePermission`, body);    
  }
  assignRolesToUsers(roleId: string) {
    return this.http.post<IApiResponse<{ role_permissions: any[], meta: any  }>>(this.prefixPath + `/Roles/assignRolesToUsers/${roleId}`, {});    
  }
  assignRolesToUsersv2(payload: { assignments: { user_id: string; role_ids: string[] }[] }) {
  return this.http.post<{ error: number; msg: string; data: any }>(this.prefixPath + '/Roles/assignRolesToUsers', payload);
}
  createRole(body: IRole) {
    return this.http.post<IApiResponse>(this.prefixPath + '/Roles/create', body);
  }

  updateRole(id: string, body: IRole) {
    return this.http.patch<IApiResponse>(this.prefixPath + `/Roles/update/${id}`, body);
  }

  getRoleDetails(id) {
    return this.http.post<IApiResponse<{ role: any }>>(this.prefixPath + `/Roles/findOne/${id}`, {});
  }

  deleteRole(id) {
    return this.http.delete(this.prefixPath + `/Roles/${id}`, {});
  }
  deleteUser(id:any) {
    return this.http.delete(this.prefixPath + `/Employees/${id}`, {});
  }
  getCommissionList<T = any>(body) {
    return this.http.post<IApiResponse<{ commissions: T[], meta: any }>>(this.prefixPath + '/commission/findAll', body);
  }

  getCommissionDetail(id) {
    return this.http.post<ICommission>(this.prefixPath + `/api/commission/detail/${id}`, {});
  }

  updateCommission(body: ICommission) {
    const { id, ...rest } = body;
    return this.http.post(this.prefixPath + `/api/commission/update/${id}`, rest);
  }

  createCommission(body: ICommission) {
    return this.http.post(this.prefixPath + '/api/commission/create', body);
  }

  getWorkingHours(body) {
    return this.http.post<IApiResponse>(this.prefixPath + '/WorkHours/findAll', body);
  }

  generateWorkingHour(body) {
    return this.http.post(this.prefixPath + '/working-hours/generate', body);
  }

  getPayroll(body) {
    return this.http.post<IReportResponse<IPayroll>>(this.prefixPath + '/api/payroll/list', body);
  }

  getDownloadPayroll(body) {
    return this.http.post(this.prefixPath + '/api/payroll/list/download', body, { responseType: 'blob' });
  }
}
