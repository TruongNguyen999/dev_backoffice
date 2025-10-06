import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ISiteReviewSummary } from '@bepos/models-v1';
import { IReportResponse } from '@bo/core/models';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {

  constructor(
    private http: HttpClient,
  ) {
  }

  syncReviews(body) {
    return this.http.post(`/api/company/reviews/sync-google`, body);
  }

  search(body) {
    return this.http.post<IReportResponse<ISiteReviewSummary>>(`/api/company/reviews/search`, body);
  }

  searchBySites(body) {
    return this.http.post(`/api/company/reviews/search-by-sites`, body);
  }

  exportReviewBySites(body) {
    return this.http.post(`/api/company/reviews/search-by-sites/download`, body, { responseType: 'blob' });
  }
}
