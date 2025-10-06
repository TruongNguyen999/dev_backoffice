import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface IQueries {
  [key: string]: unknown
}

@Injectable()
export class ReportSalesService {
  private readonly _queries$ = new BehaviorSubject<IQueries>({});
  queries$ = this._queries$.asObservable();
  get currentQueries() {
    return this._queries$.value;
  }
  constructor() { }

  updateQueries(queries: IQueries) {
    queries = {
      ...this.currentQueries,
      ...queries
    };
    this._queries$.next(queries)
  }
}
