import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  IGiftCardDetail,
  IGiftCardDetailRequest,
  IGiftCardExpiredBody,
  IGiftCardHistoryBody,
  IMyGiftCardAtMyStoreRequest,
  IMyGiftCardAtOtherStoresRequest,
  IOtherGiftCardAtMyStoreRequest
} from '@bepos/models-v1';
import { getSaleEndpoint } from './constants/end-points';
import { IExportRequestBody } from './models/export-vm';

@Injectable({
  providedIn: 'root'
})
export class GiftCardService {
  constructor(
    private http: HttpClient
  ) { }

  retrieveHistory<T = any>(body: IGiftCardHistoryBody) {
    //getSaleEndpoint() + '/api/giftcards/history/v1'
    return this.http.post<{ rows: T[], meta: { agg: T } }>('/api/giftcard/history', body);
  }

  downloadHistory<T = any>(body: IExportRequestBody) {
    //getSaleEndpoint() + '/api/giftcards/history/download/v1'
    return this.http.post('/api/giftcard/history/download', body, { responseType: 'blob' });
  }

  retrieveExpired<T = any>(body: IGiftCardExpiredBody) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/expired/v1', body);
  }

  retrieveDetail(body: IGiftCardDetail) {
    return this.http.post<{ _actions: any[], [key: string]: any }>(getSaleEndpoint() + '/api/giftcards/detail/v1', body);
  }

  downloadDetail(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/detail/download/v1', body, { responseType: 'blob' });
  }

  retrieveMyGiftCardAtMyStore<T = any>(body: IMyGiftCardAtMyStoreRequest) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/my-at-my-store/v1', body);
  }

  downloadMyGiftCardAtMyStore(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/my-at-my-store/download/v1', body, { responseType: 'blob' });
  }

  retrieveMyGiftCardAtOtherStores<T = any>(body: IMyGiftCardAtOtherStoresRequest) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/my-at-other-stores-overall/v1', body);
  }

  downloadMyGiftCardAtOtherStores(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/my-at-other-stores-overall/download/v1', body, { responseType: 'blob' });
  }

  retrieveOtherGiftCardAtMyStore<T = any>(body: IOtherGiftCardAtMyStoreRequest) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/others-at-my-store-overall/v1', body);
  }

  downloadOtherGiftCardAtMyStore(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/others-at-my-store-overall/download/v1', body, { responseType: 'blob' });
  }

  retrieveMyGiftCardAtOtherStoresDetail<T = any>(body: IGiftCardDetailRequest) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/my-at-other-stores/v1', body);
  }

  downloadMyGiftCardAtOtherStoresDetail(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/my-at-other-stores/download/v1', body, { responseType: 'blob' });
  }

  retrieveOtherGiftCardAtMyStoreDetail<T = any>(body: IGiftCardDetailRequest) {
    return this.http.post<{ rows: T[], meta: { agg: T } }>(getSaleEndpoint() + '/api/giftcards/others-at-my-store/v1', body);
  }

  downloadOtherGiftCardAtMyStoreDetail(body: IExportRequestBody) {
    return this.http.post(getSaleEndpoint() + '/api/giftcards/others-at-my-store/download/v1', body, { responseType: 'blob' });
  }
}
