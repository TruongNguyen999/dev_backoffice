import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IAppointmentSetting } from '@bepos/models-v1';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  private prefixPath = `${environment.apiUrl}/booking`;
  constructor(
    private http: HttpClient,
  ) { }

  getSetting() {
    return this.http.get<IAppointmentSetting>(`${this.prefixPath}/schedule/setting`);
  }

  saveSetting(body) {
    return this.http.post(`${this.prefixPath}/schedule/setting`, body);
  }
}
