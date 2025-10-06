import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { IReportResponse } from '@bo/core/models';

@Injectable({
  providedIn: 'root',
})
export class ConnectService {
  constructor(
    private http: HttpClient,
    private firebaseAuth: AngularFireAuth,
  ) {}

  getConnectList() {
    return this.http.post(`/api/company/connect/list`, {});
  }

  getConnectDetail(id) {
    return this.http.post(`/api/company/connect/detail/${id}`, {});
  }

  createConnect(body) {
    return this.http.post('/api/company/connect/create', body);
  }

  editConnect(body) {
    const { id, ...rest } = body;
    return this.http.post<{ id: string }>(
      `/api/company/connect/update/${id}`,
      rest,
    );
  }

  getFacebookPages(body) {
    return this.http.post<
      IReportResponse<{ name: string; access_token: string }>
    >('/api/company/connect/facebook/pages/list', body);
  }

  getZaloAccessToken(body, headers) {
    const bodyInSearchParams = new URLSearchParams(body);
    return this.http.post<{
      access_token: string;
      refresh_token: string;
      expire_in: number;
    }>('https://oauth.zaloapp.com/v4/oa/access_token', bodyInSearchParams.toString(), {
      headers: {
        ...headers,
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
    });
  }
}
