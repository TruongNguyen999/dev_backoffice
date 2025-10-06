import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IFeedBackByQuestionsItem, IStatisticsReportRequest } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';
import {
  getBeDisplayEndpoint,
  getReferenceEndpoint,
  getSaleEndpoint,
} from '@bo/core/services/data/constants/end-points';
import { IExportRequestBody } from '@bo/core/services/data/models/export-vm';

@Injectable({
  providedIn: 'root',
})
export class BeDisplayService {

  constructor(
    private http: HttpClient,
  ) {
  }

  getTimeClockReport(body: IStatisticsReportRequest) {
    return this.http.post<IReportResponse>(`/api/be-display/timecards/search`, body);
  }

  getFeedbackOverview<T = any>(body: IStatisticsReportRequest) {
    return this.http.post<{ overview: T, byday: T }>(`/api/be-display/feedback/overview`, body);
  }

  getFeedbackByQuestions<T = any>(body: IStatisticsReportRequest) {
    return this.http.post<IFeedBackByQuestionsItem[]>(`/api/be-display/feedback/overview/by-questions`, body);
  }

  getFeedbackHistory(body: IStatisticsReportRequest) {
    return this.http.post<IReportResponse>(`/api/be-display/feedback/search`, body);
  }

  downloadTimeClockReport(body: IExportRequestBody) {
    return this.http.post(`/api/be-display/timecards/download`, body, { responseType: 'blob' });
  }

  downloadFeedbackHistoryReport(body: IExportRequestBody) {
    return this.http.post(`/api/be-display/feedback/download`, body, { responseType: 'blob' });
  }
}
