import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IApiResponse } from '@bo/core/models';
import { getSettingEndpoint } from '@bo/core/services/data/constants/end-points';
import { environment } from 'apps/backoffice/src/environments/environment';
import { IMobileSetting } from 'libs/models-v1/src/lib/setting';

@Injectable({
  providedIn: 'root'
})
export class SettingService {

  constructor(private http: HttpClient) { }

  getMobileSetting() {
    return this.http.post<IMobileSetting>(getSettingEndpoint() + '/api/companies/mobile/get/v1', { });
  }

  setMobileSetting(body) {
    return this.http.post(getSettingEndpoint() + '/api/companies/mobile/set/v1', body);
  }

  setSetting(body) {
    return this.http.post(`${environment.apiUrl}/Companies/findAll/`, body);
  }

  getSetting() {
    return this.http.post<IApiResponse>(`${environment.apiUrl}/Companies/findAll/`, { });
  }
}
