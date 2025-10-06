import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IReportResponse } from '@bo/core/models';
import { IApiLogsReportParams } from '../../../../../../../libs/models-v1/src/lib/api-logs';

@Injectable({
  providedIn: 'root',
})
export class ApiLogsService {

  constructor(
    private http: HttpClient,
  ) {
  }

  getFunctionNames() {
    return this.http.get<IReportResponse<{func: String}>>(`/api/company/api-logs/funcs`);
  }

  getApiLogs(body: IApiLogsReportParams) {
    return this.http.post<IReportResponse>(`/api/company/api-logs/calls`, body);
  }

  export(body) {
    return this.http.post(`/api/company/api-logs/calls/download`, body, { responseType: 'blob' });
  }
}
