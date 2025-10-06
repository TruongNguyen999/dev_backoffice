import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

interface ITableRequest {
  zoneId: string;
  page: number;
  limit: number;
  search_text?: string;
}

interface ITableResponse {
  TableSections: Array<{
    id: string;
    name: string;
    status: string; // e.g., 'SCHEDULED', 'STOPPED', 'ACTIVE'
    [key: string]: any;
  }>;
  meta: {
    limit: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class TableService {
  private prefixPath = `${environment.apiUrl}/table`;

  constructor(private http: HttpClient) {}

  getAllTable(body: ITableRequest): Observable<IApiResponse<ITableResponse>> {
    return this.http.post<IApiResponse<ITableResponse>>(`${this.prefixPath}/findAll`, body);
  }

  createTable<T>(body: { name: string; zoneId: string; [key: string]: any }): Observable<IApiResponse<{ newTable: T }>> {
    const { id, ...rest } = body;
    return this.http.post<IApiResponse<{ newTable: T }>>(`${this.prefixPath}/create`, rest);
  }

  updateTable<T>(id: string, body: { name: string; [key: string]: any }): Observable<IApiResponse<{ newTable: T }>> {
    return this.http.patch<IApiResponse<{ newTable: T }>>(`${this.prefixPath}/${id}`, body);
  }
}