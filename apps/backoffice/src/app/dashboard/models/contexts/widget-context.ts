import { BehaviorSubject, Observable, ReplaySubject } from 'rxjs';


export abstract class WidgetContext<T = any> {

  loading$: Observable<boolean>;
  data$: Observable<T>;

  params: any;
  noData = true;

  private _loading$ = new BehaviorSubject(false);
  private _data$ = new ReplaySubject<T>(1);

  protected constructor() {
    this.loading$ = this._loading$.asObservable();
    this.data$ = this._data$.asObservable();
  }

  setLoading(value: boolean) {
    this._loading$.next(value);
  }

  setData(value: T) {
    this._data$.next(value);
    this.noData = this.noDataPredicate(value);
  }

  setRequestParams(params) {
    this.params = params;
  }

  noDataPredicate(data: T) {
    if (!data) {
      return true;
    }

    if (Array.isArray(data)) {
      return data.length === 0;
    }

    return false;
  }

}
