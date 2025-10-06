import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  IBooking,
  IReqBookableEmployees,
  IReqBookingDetail,
  IReqCustomerPackages,
  IReqSaveBooking,
  ISaveReminderParams,
  IScheduleRequestBody,
} from '@bepos/models-v1';
import { getAppointmentEndpoint, getSaleEndpoint } from '@bo/core/services/data/constants/end-points';
import { IApiResponse, IReportResponse } from '../../models';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})

export class ScheduleService {

  private prefixPath = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {
  }

  getSchedules<T = any>(body: IScheduleRequestBody) {
    return this.http.post<IApiResponse<{ Bookings: T[], meta: any }>>(
      this.prefixPath + '/Bookings/findAll', body
    );
  }

  setScheduleToAccepted(body: { id: string }) {
    return this.http.post(this.prefixPath + '/schedule/status/accepted/v1', body);
  }

  setScheduleToNoShow(body: { id: string }) {
    return this.http.post(this.prefixPath + '/schedule/status/no-show/v1', body);
  }

  getBookableEmployees(params?: IReqBookableEmployees) {
    const url = this.prefixPath + `/schedule/employee/bookable-list/v1`;
    return this.http.post<any[]>(url, params);
  }

  getCustomerPackages(params?: IReqCustomerPackages) {
    const url = getSaleEndpoint() + `/api/packages/by-customer/v1`;
    return this.http.post<IReportResponse>(url, params);
  }

  createBooking(params?: IReqSaveBooking) {
    const url = this.prefixPath + `/Bookings/create`;
    return this.http.post<{ id: string }>(url, params);
  }

  getBookingDetail(params: IReqBookingDetail) {
    const url = this.prefixPath + `/Bookings/findOne/${params.id}`;
    return this.http.post<IBooking>(url, params);
  }

  deleteBooking(id: string) {
    const url = this.prefixPath + `/api/schedule/delete/v1`;
    return this.http.post<any>(url, { id });
  }
}
