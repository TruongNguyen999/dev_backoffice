import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ReportName } from '@bo/dashboard/constants/report-name';
import { DashboardService } from '@bo/dashboard/services/dashboard.service';
import { WidgetRegistry } from '@bo/dashboard/services/widget-registry.service';
import { TranslocoService } from '@ngneat/transloco';
import { endOfToday, isEqual, startOfToday } from 'date-fns';
import { ConnectableObservable, Observable, partition } from 'rxjs';
import { map, pairwise, publish, startWith, switchMap } from 'rxjs/operators';
import {
  DashboardFormState,
  FiltersFormState,
  ReportsFormState,
} from './models/dashboard.models';

@Component({
  selector: 'be-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  providers: [DashboardService, WidgetRegistry],
})
export class DashboardComponent implements OnInit, OnDestroy {
  ReportType = ReportName;

  formGroup: FormGroup;

  constructor(
    private appContext: AppContext,
    private dashboardService: DashboardService,
    private transloco: TranslocoService,
    private fb: FormBuilder,
    private header: HeaderService,
  ) { }

  ngOnInit() {
    this.createForm();
    this.getReports();
    //this.watchFormChanges();
    this.header.title = 'dashboard';
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

  // private watchFormChanges() {
  //   const connectable$ = (this.formGroup.valueChanges as Observable<
  //     DashboardFormState
  //   >).pipe(
  //     startWith<any, any>(this.formGroup.value),
  //     pairwise(),
  //     publish(),
  //   ) as ConnectableObservable<[DashboardFormState, DashboardFormState]>;

  //   const [filterChanges$, reportChanges$] = partition(
  //     connectable$,
  //     ([{ filters: prevFilters }, { filters: currentFilters }]) =>
  //       isFiltersChange(prevFilters, currentFilters),
  //   );

  //   filterChanges$
  //     .pipe(
  //       switchMap(([, currentState]) =>
  //         this.dashboardService.getReports(currentState),
  //       ),
  //     )
  //     .subscribe();

  //   reportChanges$
  //     .pipe(
  //       map(([prevState, currentState]) => {
  //         const compareStateFor = getCompareStateFn(prevState, currentState);

  //         return [
  //           currentState,
  //           [
  //             compareStateFor(ReportName.OverallSale),
  //             compareStateFor(ReportName.TopProducts),
  //             compareStateFor(ReportName.TopServices),
  //           ].filter(Boolean),
  //         ];
  //       }),
  //       switchMap(
  //         ([currentState, changes]: [DashboardFormState, ReportName[]]) =>
  //           this.dashboardService.getReports(currentState, changes),
  //       ),
  //     )
  //     .subscribe();

  //   connectable$.connect();
  // }

  private getReports() {
    const formValue = this.formGroup.value;

    return this.dashboardService.getReports(formValue).subscribe();
  }

  private createForm() {
    this.formGroup = this.fb.group({
      filters: this.fb.group({
        site: null,
        dateRange: [[startOfToday(), endOfToday()]],
      }),
      [ReportName.OverallSale]: this.fb.group({
        byQuantity: false,
      }),
      [ReportName.TopProducts]: this.fb.group({
        byQuantity: false,
      }),
      [ReportName.TopServices]: this.fb.group({
        byQuantity: false,
      }),
    });
  }
}

const COMPARE_FNS: {
  [p in ReportName]?: (
    prev: ReportsFormState[p],
    current: ReportsFormState[p],
  ) => boolean;
} = {
  [ReportName.OverallSale]: (prev, current) =>
    prev.byQuantity !== current.byQuantity,
  [ReportName.TopProducts]: (prev, current) =>
    prev.byQuantity !== current.byQuantity,
  [ReportName.TopServices]: (prev, current) =>
    prev.byQuantity !== current.byQuantity,
};

function getCompareStateFn(
  prevReportState: ReportsFormState,
  currentReportState: ReportsFormState,
) {
  return (name: ReportName) => {
    const prevState = prevReportState[name];
    const currentState = currentReportState[name];
    const compareFn = COMPARE_FNS[name] || (() => false);

    if (compareFn(prevState, currentState)) {
      return name;
    }

    return null;
  };
}

function isFiltersChange(prev: FiltersFormState, current: FiltersFormState) {
  if (prev.site !== current.site) {
    return true;
  }

  const [prevFromDate, prevToDate] = prev.dateRange;
  let currentFromDate = null;
  let currentToDate = null;
  if (
    current.dateRange &&
    Array.isArray(current.dateRange) &&
    current.dateRange.length === 2
  ) {
    [currentFromDate, currentToDate] = current.dateRange;
  }

  return (
    !isEqual(prevFromDate, currentFromDate) ||
    !isEqual(prevToDate, currentToDate)
  );
}
