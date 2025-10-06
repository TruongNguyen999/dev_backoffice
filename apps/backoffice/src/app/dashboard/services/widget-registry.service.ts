import { Injectable, OnDestroy } from '@angular/core';
import { ReportName } from '@bo/dashboard/constants/report-name';
import { ReplaySubject } from 'rxjs';
import { WidgetContext } from '../models/contexts/widget-context';

@Injectable()
export class WidgetRegistry implements OnDestroy {

  contexts$ = new ReplaySubject<{
    [p in ReportName]: WidgetContext
  }>(1);

  constructor() { }

  ngOnDestroy(): void {
    this.contexts$.complete();
  }

  register(context) {
    this.contexts$.next(context);
  }

}
