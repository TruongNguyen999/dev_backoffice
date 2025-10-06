import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CashMovementService {

  constructor(
    private http: HttpClient,
  ) {
  }

  search(body) {
    return this.http.post('/api/cash-movement/search', body);
  }

  download(body) {
    return this.http.post('/api/cash-movement/download', body, { responseType: 'blob' });
  }
}
