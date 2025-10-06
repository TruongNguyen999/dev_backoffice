import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import {
  IOnHoldSalesByTypeReportBody,
  IOnHoldSalesReportBody,
  IOverallSaleReportBody,
  IPaidByCustomerReportBody,
  ISaleAdjustmentReportBody,
  ISaleByIntervalRequestBody,
  ISaleByStaff,
  ISaleHistoryReportBody,
  ISaleReportByProductBody,
  ISaleReportBySiteBody,
  ISaleReportByTypeBody,
  ISalesByCategoryDetailRequestBody,
  ISalesByCategoryRequestBody,
  ISalesByCustomerReportBody,
  IServiceByCustomer,
  IServiceByStaff,
  IStatisticsReportRequest,
  IVoidedSaleReportBody,
} from '@bepos/models-v1';
import { IApiResponse, IReportResponse } from '@bo/core/models';
import { getSaleEndpoint } from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';
import { ISaleDetailResponse } from '@bo/core/services/data/models/response-vm';
import { environment } from 'apps/backoffice/src/environments/environment';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SaleService {
  private prefixPath = `${environment.apiUrl}`;
  constructor(
    private http: HttpClient,
    private firestore: AngularFirestore,
  ) {
  }

  getReports(body: IStatisticsReportRequest) {
    return this.http.post(this.prefixPath + '/statistics/v1', body);
  }

  getOrdersStatistics(body: IStatisticsReportRequest) {
    return this.http.post(this.prefixPath + '/Orders/getOrdersStatistics', body);
  }

  getTopProducts(type: string, body: IStatisticsReportRequest, limit: number = 10) {
    const fullBody = { ...body, type: type, page: 1, limit: limit };
    const now = new Date().getTime();
    if (type == "product") {
      return this.http.post<IApiResponse<{ top_products: any[] }>>(this.prefixPath + '/Orders/reportTopProducts?type=product&_t=' + now.toString(), fullBody);
    } else {
      return this.http.post<IApiResponse<{ top_products: any[] }>>(this.prefixPath + '/Orders/reportTopProducts?type=service&_t=' + now.toString(), fullBody);
    }
  }

  getTopEmployees(body: IStatisticsReportRequest, limit: number = 10) {
    const fullBody = { ...body, page: 1, limit: limit };
    return this.http.post<IApiResponse<{ top_employees: any[] }>>(this.prefixPath + '/Orders/reportTopEmployees', fullBody);
  }


  retrieveOverallSaleReport<T = any>(body: IOverallSaleReportBody) {
    return this.http.post<{ rows: T[], meta: { agg: T, no_of_rows: number } }>(this.prefixPath + '/by-locations', body);
  }

  downloadOverallSaleReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-locations/download', body, { responseType: 'blob' });
  }

  retrieveOverallSaleReportBySite<T = any>(body: ISaleReportBySiteBody) {
    body.page = body.page || 1;
    body.size = body.size || 10;
    return this.http.post<{ rows: T[], meta: { agg: T } }>(this.prefixPath + '/location/v1', body);
  }

  downloadOverallSaleReportBySite(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/location/download/v1', body, { responseType: 'blob' });
  }

  retrieveSaleDetail(body) {
    return this.http.post<ISaleDetailResponse>(this.prefixPath + '/detail/v1', body);
  }

  downloadSaleDetail(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/detail/download/v1', body, { responseType: 'blob' });
  }

  retrieveOverallSaleReportByType<T = any>(body: ISaleReportByTypeBody) {
    body.page = body.page || 1;
    body.size = body.size || 10;
    return this.http.post<{ rows: T, meta: any }>(this.prefixPath + '/by-type/v1', body);
  }

  downloadOverallSaleReportByType(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-type/download/v1', body, { responseType: 'blob' });
  }

  retrieveSaleReportByProduct<T = any>(body: ISaleReportByProductBody) {
    body.page = body.page || 1;
    body.size = body.size || 10;
    return this.http.post<{ rows: T, meta: any }>(this.prefixPath + '/by-product/v1', body);
  }

  downloadSaleReportByProduct(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-product/download/v1', body, { responseType: 'blob' });
  }

  retrieveVoidedSaleReport<T = any>(body: IVoidedSaleReportBody) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(this.prefixPath + '/voided/v1', body);
  }

  downloadVoidedSaleReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/voided/download/v1', body, { responseType: 'blob' });
  }

  retrieveReturnedSaleReport<T = any>(body) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(this.prefixPath + '/returned/v1', body);
  }

  downloadReturnedSaleReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/returned/download/v1', body, { responseType: 'blob' });
  }

  retrieveOnHoldSalesReport(body: IOnHoldSalesReportBody) {
    return this.http.post<{ meta: { agg: any }; rows: Array<any> }>(this.prefixPath + '/onhold/v1', body);
  }

  downloadOnHoldSalesReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/onhold/download/v1', body, { responseType: 'blob' });
  }

  retrieveOnHoldSaleByTypeReport(body: IOnHoldSalesByTypeReportBody) {
    return this.http.post<{ meta: { agg: any }; rows: Array<any> }>(this.prefixPath + '/onhold/by-type/v1', body);
  }

  downloadOnHoldSaleByTypeReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/onhold/by-type/download/v1', body, { responseType: 'blob' });
  }

  retrieveSalesByCustomerReport<T = any>(body: ISalesByCustomerReportBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/overall-by-customer/v1', body);
  }

  downloadSalesByCustomerReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/overall-by-customer/download/v1', body, { responseType: 'blob' });
  }

  retrievePaidByCustomer<T = any>(body: IPaidByCustomerReportBody) {
    return this.http.post<any>(this.prefixPath + '/sale/api/sale/paid-by-customer/v1', body);
  }

  retrieveSaleHistoryReport<T = any>(body: ISaleHistoryReportBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/history', body);
  }

  downloadSaleHistoryReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/history/download', body, { responseType: 'blob' });
  }

  downloadSaleHistoryDetailsReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/history-details/download', body, { responseType: 'blob' });
  }

  retrieveDiscountReport<T = any>(body: ISaleAdjustmentReportBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/discount/v1', body);
  }

  downloadDiscountReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/discount/download/v1', body, { responseType: 'blob' });
  }

  retrieveSaleReportByInterval<T = any>(body: ISaleByIntervalRequestBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/sales-by-interval/v1', body);
  }

  downloadSaleReportByInterval(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/sales-by-interval/download/v1', body, { responseType: 'blob' });
  }

  retrieveSaleReportByCategory<T = any>(body: ISalesByCategoryRequestBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/by-categories', body);
  }

  downloadSaleReportByCategory(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-categories/download', body, { responseType: 'blob' });
  }

  retrieveSaleReportByCategoryWithDetails<T = any>(body: ISalesByCategoryRequestBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/by-categories-with-details', body);
  }

  downloadSaleReportByCategoryWithDetails(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-categories-with-details/download', body, { responseType: 'blob' });
  }

  retrieveSaleReportByCategoryDetail<T = any>(body: ISalesByCategoryDetailRequestBody) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/by-category-detail', body);
  }

  downloadSaleReportByCategoryDetail(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/by-category-detail/download', body, { responseType: 'blob' });
  }

  retrieveSaleReportByStaff<T = any>(body: ISaleByStaff) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/sale-by-staff', body);
  }

  downloadSaleReportByStaff(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/sale-by-staff/download', body, { responseType: 'blob' });
  }

  retrieveProductByStaff<T = any>(body: IServiceByStaff) {
    return this.http.post<{ meta: { agg: T }; rows: T[] }>(this.prefixPath + '/product-by-staff', {
      ...body,
    });
  }

  downloadServiceByStaff(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/product-by-staff/download', body, { responseType: 'blob' });
  }

  getOnlineOrder(body: IStatisticsReportRequest) {
    return this.http.post<IReportResponse>(this.prefixPath + '/online-order/v1', body);
  }

  getOrderDetail(body) {
    return this.firestore.doc(`orders/${body.id}`).get();
  }

  downloadOnlineOrderReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/online-order/download/v1', body, { responseType: 'blob' });
  }

  retrieveOverallSaleByProductTypeReport<T = any>(body: IOverallSaleReportBody) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(this.prefixPath + '/overall-by-product-type/v1', body);
  }

  downloadOverallSaleByProductTypeReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/overall-by-product-type/download/v1', body, { responseType: 'blob' });
  }

  retrieveServiceByCustomerReport<T = any>(body: IServiceByCustomer) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(this.prefixPath + '/sale-by-customer', body);
  }

  downloadServiceByCustomerReport(body: IExportRequestBody) {
    return this.http.post(this.prefixPath + '/sale-by-customer/download', body, { responseType: 'blob' });
  }
}

