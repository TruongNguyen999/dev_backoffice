import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IReportResponse } from '@bo/core/models';
import { getNewsEndpoint } from '@bo/core/services/data/constants/end-points';
import { INewsCategory, IPost } from 'libs/models-v1/src/lib/news';

@Injectable({
  providedIn: 'root'
})
export class NewsService {

  constructor(
    private http: HttpClient,
  ) { }

  getNewsCategories() {
    return this.http.post<IReportResponse>(`${getNewsEndpoint()}/api/news-categories/search/v1`, {})
  }

  getNews(body) {
    return this.http.post<IReportResponse>(`${getNewsEndpoint()}/api/news/search/v1`, body)
  }

  saveNewsCategory(body) {
    return this.http.post(`${getNewsEndpoint()}/api/news-categories/save/v1`, body)
  }

  saveNews(body) {
    return this.http.post(`${getNewsEndpoint()}/api/news/save/v1`, body)
  }

  getPostDetail(body) {
    return this.http.post<IPost>(`${getNewsEndpoint()}/api/news/detail/v1`, body)
  }

  getCategoryDetail(body) {
    return this.http.post<INewsCategory>(`${getNewsEndpoint()}/api/news-categories/detail/v1`, body)
  }
}
