import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SiteHierarchy, ZoneHierarchy } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';

import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ZoneService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(private http: HttpClient) {}

  getAllZone(body) {
      //return this.http.post<IReportResponse<{ id: string, name: string, address: string, active: boolean }>>(`${this.prefixPath}/search`, body);
      return this.http.post<IApiResponse<{
        [x: string]: any[]; Zone: ZoneHierarchy[] 
}>>(`${this.prefixPath}/TableSections/findAll`, body);
    }

      createSite<T>(body) {
    const { id, ...rest } = body;

    return this.http.post<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/TableSections/create`, rest);
  }
  
  updateSite<T>(id, body) {
    return this.http.patch<IApiResponse<{ newSiteGroups: T }>>(`${this.prefixPath}/TableSections/${id}`, body.name);
  }
}
