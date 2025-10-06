import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IStaffActivitiesRequest } from '@bepos/models-v1';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private prefixPath = `${environment.apiUrl}/employees`;

  constructor(
    private http: HttpClient
  ) { }

  getStaffActivities<T = any>(body: IStaffActivitiesRequest) {
    return this.http.post<{ rows:  T[], meta: {agg: T}}>(`${this.prefixPath}/activities/v1`, body);
  }

  downloadStaffActivities(body: IExportRequestBody) {
    return this.http.post(`${this.prefixPath}/activities/download/v1`, body, { responseType: 'blob' });
  }
}
