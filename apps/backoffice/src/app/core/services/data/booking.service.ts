import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IReminderReportParams, ISaveReminderParams } from '@bepos/models-v1';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getReport<T = any>(body) {
    return this.http.post<{ rows: T, meta: any }>(this.prefixPath + '/api/booking/report', body);
  }

  downloadReport(body) {
    return this.http.post(this.prefixPath + '/api/booking/report/download', body, { responseType: 'blob' });
  }

  getBookingByHourReport<T = any>(body) {
    return this.http.post<{ rows: T, meta: any }>('/appointment/api/booking/report/by-hour/v1', body);
  }

  createReminder(body: ISaveReminderParams) {
    return this.http.post(this.prefixPath + '/BookingReminds/create', body);
  }

  updateReminder(id: string, body: ISaveReminderParams) {
    return this.http.patch(this.prefixPath + `/BookingReminds/${id}`, body);
  }

  getReminders<T = any>(body: IReminderReportParams) {
    return this.http.post<IApiResponse<{ BookingRemind: T, meta: any }>>(this.prefixPath + '/BookingReminds/findAll', body);
  }
}
