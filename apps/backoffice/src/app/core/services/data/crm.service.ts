import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ICategory, ICustomer } from '@bepos/models-v1';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
import { IReportApiRequest, IReportResponse } from '../../models';
import {
  ICustomerCareActivitiesParams,
  ICustomerExtendedFields,
  ICustomerRequest,
  IReqParamsAppointmentsHistory,
  IReqParamsCreateActivity,
  IReqParamsCreateNextAction,
  IReqParamsSalesHistory,
  IReqParamsTopProducts,
} from '../../models/crm';
import { getCrmEndpoint } from './constants/end-points';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CrmService {
  private prefixPath = `${environment.apiUrl}/Customers`;
  private crmActivitiesPrefixPath = getCrmEndpoint() + '/api/crm-activities';
  private crmNextActionsPrefixPath = getCrmEndpoint() + '/api/crm-next-actions';

  constructor(private http: HttpClient) {}

  getBookings(params?: IReqParamsAppointmentsHistory) {
    const url = `${this.prefixPath}/bookings/v1`;
    return this.http.post<IReportResponse>(url, params);
  }

  getSales(params?: IReqParamsSalesHistory) {
    const url = `${this.prefixPath}/sales/v1`;
    return this.http.post<IReportResponse>(url, params);
  }

  getTopProducts(params?: IReqParamsTopProducts) {
    const url = `${this.prefixPath}/top-products/v1`;
    return this.http.post<IReportResponse>(url, params);
  }

  createCrmActivity(params?: IReqParamsCreateActivity) {
    return this.http.post(
      `${this.prefixPath}/api/crm/activities/create`,
      params,
    );
  }

  updateCrmActivity(params?: IReqParamsCreateActivity) {
    return this.http.post(
      `${this.prefixPath}/api/crm/activities/update/${params.id}`,
      params,
    );
  }

  deleteCrmActivity(params?: IReqParamsCreateActivity) {
    return this.http.post(
      `${this.prefixPath}/api/crm/activities/delete/${params.id}`,
      {},
    );
  }

  createCrmNextAction(params?: IReqParamsCreateNextAction) {
    return this.http.post<{ id: string }>(
      `${this.prefixPath}/create/v1`,
      params,
    );
  }

  createCrmChannel(params?: IReqParamsCreateNextAction) {
    return this.http.post<{ id: string }>(
      this.prefixPath + '/api/crm-social-channels/create/v1',
      params,
    );
  }

  saveCustomer(body: ICustomerRequest) {
    if (body.id) {
      return this.http.put<any>(`${this.prefixPath}/${body.id}`, body);
    }
    return this.http.post<any>(`${this.prefixPath}/create`, body);
  }

  getCustomerExtraFields() {
    return this.http.post<ICustomerExtendedFields>(
      `${this.prefixPath}/extended-fields/v1`,
      {},
    );
  }

  getCustomerCareActivities(body: ICustomerCareActivitiesParams) {
    return this.http.post<IReportResponse>(
      `${this.prefixPath}/api/crm/activities/search`,
      body,
    );
  }

  downloadCustomerCareActivities(body: IExportRequestBody) {
    return this.http.post(
      `${this.prefixPath}/api/crm/activities/download`,
      body,
      { responseType: 'blob' },
    );
  }

  getCustomersByIds(ids: string[]) {
    return this.http.get<IReportResponse<ICustomer>>(
      `${this.prefixPath}/api/crm/customers/by-ids`,
      {
        params: {
          ids: ids.join(','),
        },
      },
    );
  }
}
