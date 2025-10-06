import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IStatisticsReportRequest, Site, SiteHierarchy } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../api/api.services';

@Injectable({
  providedIn: 'root',
})
export class SiteService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(
    private http: HttpClient,
    private apiService: ApiService
  ) { }

  getSitesByCompany(companyId: string, onlyWorkSite?: boolean): Observable<Site[]> {
    return this.apiService
      .post<IApiResponse<{ Sites: Site[] }>>(
        `${this.prefixPath}/sites/findAll`,
        { company_id: companyId, onlyWorkSite: onlyWorkSite || false },
        { is_filter: true }
      )
      .pipe(
        map(response => {
          if (response.error !== 0) {
            throw new Error(response.msg || 'Đã xảy ra lỗi khi lấy danh sách chi nhánh');
          }
          return response.data.Sites || [];
        })
      );
  }

  getSiteGroupsByEmployee(body: { company_id: string; employee_id: string }) {
    return this.http
      .post<IApiResponse<{ siteGroups: SiteHierarchy[] }>>(
        `${this.prefixPath}/SiteGroups/findAll`,
        body
      )
      .pipe(
        map((response) => {
          if (response.error !== 0) {
            throw new Error(response.msg || 'Đã xảy ra lỗi khi lấy site groups');
          }
          // Gán _sites mặc định nếu không tồn tại
          return (response.data.siteGroups || []).map(g => ({
            ...g,
            _sites: Array.isArray(g._sites) ? g._sites : []
          }));
        })
      );
  }

  searchSiteList(body: IStatisticsReportRequest) {
    return this.http.post<IApiResponse<{ Sites: any[], meta: any }>>(
      this.prefixPath + `/sites/findAll`,
      body,
    );
  }

  getAllSite(body: any, isFilter: boolean = false): Observable<IApiResponse<{
    meta: { total: number; page: number; }; Sites: Site[]
  }>> {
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
      }/sites/findAll?${queryParams.toString()}`;

    return this.apiService.post<IApiResponse<{ Sites: Site[], meta: { total: number; page: number; } }>>(
      urlWithParams,
      body,
      { is_filter: isFilter }
    );
  }

  getSiteDetail<T>(id) {
    return this.http.post<IApiResponse<{ Site: T }>>(`${this.prefixPath}/sites/findOne/${id}`, {});
  }

  createSite<T>(body) {
    const { id, ...rest } = body;
    console.log('rest', rest)
    return this.http.post<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/sites/create`, rest);
  }

  updateSite<T>(id, body) {
    console.log('body', body)
    return this.http.patch<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/sites/${id}`, body);
  }

  uploadFile(formData: FormData): Observable<any> {
    return this.http.post('/FileUpload/upload', formData); // Adjust endpoint as needed
  }

  removeSite<T>(id) {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/sites/${id}`, {});
  }

  getAllSiteGroup(body) {
    return this.http.post<IApiResponse<{ siteGroups: SiteHierarchy[] }>>(`${this.prefixPath}/SiteGroups/findAll`, body);
  }

  getSiteGroupDetail<T>(id) {
    return this.http.post<IApiResponse<{ siteGroup: T }>>(`${this.prefixPath}/SiteGroups/findOne/${id}`, {});
  }

  createSiteGroup<T>(body) {
    const { id, ...rest } = body;
    return this.http.post<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/SiteGroups/create`, rest);
  }

  updateSiteGroup<T>(id, body) {
    return this.http.patch<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/SiteGroups/${id}`, body);
  }

  removeSiteGroup<T>(id) {
    return this.http.delete<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/SiteGroups/${id}`, {});
  }
}
