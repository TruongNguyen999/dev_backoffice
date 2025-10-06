import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IFeedBackByQuestionsItem, IFeedbackOverview } from '@bepos/models-v1';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { BeDisplayService } from '@bo/core/services/data/be-display.service';
import { DateFns } from '@bo/core/services/date-fns.service';
import { HeaderService } from '@bo/core/services/header.service';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { compareAsc, endOfDay, endOfToday, startOfDay, startOfToday } from 'date-fns';
import { Options } from 'highcharts';
import { forkJoin, Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-feedback-overview',
  templateUrl: './feedback-overview.component.html',
  styleUrls: ['./feedback-overview.component.scss'],
})
export class FeedbackOverviewComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {

  overview: { items?: any[], avg?: string, no_of_reviews?: string } = {};
  byDay: any = [];
  byQuestions: IFeedBackByQuestionsItem[] = [];
  isLoading = false;
  isExporting = false;
  noData = true;
  ratingNumberChartOptions: Options;
  csatOvertimeChartOptions: Options;
  filterForm: FormGroup;

  destroyed$ = new Subject<void>();

  get sites() {
    return this.filterForm.get('sites') as FormControl;
  }

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private  beDisplayService: BeDisplayService,
    private dateFns: DateFns,
    private transloco: TranslocoService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'be_display.feedback_overview';
    this.filterForm = this.fb.group({
      sites: null,
      displays: null,
      dateRange: [[startOfToday(), endOfToday()]],
    });

    this.getReportData();
  }

  brAfterParseLocation({ query }: IRouterState): void {
    if (Object.keys(query || {}).length <= 0) {
      return;
    }
    let { from, to } = query;
    const { displays, sites } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if (dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }
    const pendingValue = {
      dateRange,
      sites: stringToArrayOrNull(sites),
      displays: stringToArrayOrNull(displays),
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: IFeedbackOverview) {
    body = body || this.buildRequest();
    this.getReport(body);
  }

  getReport(request: any) {
    this.isLoading = true;
    forkJoin([
      this.beDisplayService.getFeedbackOverview({ ...request }),
      this.beDisplayService.getFeedbackByQuestions({ ...request }),
    ]).pipe(
      finalize(() => this.isLoading = false),
      takeUntil(this.destroyed$),
    ).subscribe(([{ overview, byday }, questions]) => {
      if (!overview.avg && !overview.no_of_reviews) {
        this.noData = true;
        return;
      }
      this.noData = false;
      this.overview = {
        ...overview,
        avg: parseFloat(overview.avg || 0).toFixed(1),
        items: [1, 2, 3, 4, 5].map(i => {
          let data = {};
          const item = overview.items.find(j => +j.rate === i) || {
            rate: i.toString(),
            percent: 0,
            no_of_reviews: 0,
          };
          switch (i) {
            case 1:
              data = {
                ...item,
                percent: item.percent || 0,
                title: item.title || this.transloco.translate('be_display.very_sad'),
                img: '/assets/img/rating-very-bad.png',
              };
              break;
            case 2:
              data = {
                ...item,
                percent: item.percent || 0,
                title: item.title || this.transloco.translate('be_display.sad'),
                img: '/assets/img/rating-bad.png',
              };
              break;
            case 3:
              data = {
                ...item,
                percent: item.percent || 0,
                title: item.title || this.transloco.translate('be_display.neutral'),
                img: '/assets/img/rating-neutral.png',
              };
              break;
            case 4:
              data = {
                ...item,
                percent: item.percent || 0,
                title: item.title || this.transloco.translate('be_display.happy'),
                img: '/assets/img/rating-happy.png',
              };
              break;
            case 5:
              data = {
                ...item,
                percent: item.percent || 0,
                title: item.title || this.transloco.translate('be_display.extreme_happy'),
                img: '/assets/img/rating-extreme-happy.png',
              };
              break;
          }

          return {
            ...data,
          };
        }),
      };
      this.byDay = byday;
      this.byQuestions = questions;
      this.ratingNumberChartOptions = this.buildRatingNumberChartOptions();
      this.csatOvertimeChartOptions = this.buildCsatOvertimeChartOptions();
    });
  }

  buildCsatOvertimeChartOptions(): Options {
    const ratings = this.byDay;
    return {
      title: null,
      xAxis: {
        categories: ratings.map(r => this.dateFns.format(+(r.date), 'PP')),
      },
      yAxis: {
        title: null,
      },
      series: [
        {
          type: 'line',
          name: this.transloco.translate('be_display.csat'),
          showInLegend: false,
          data: ratings.map(r => +(parseFloat(r.avg_rate).toFixed(1))),
          color: '#1677FF',
          dataLabels: {
            align: 'center',
            enabled: false,
            useHTML: true,
            color: '#1677FF',
          },
        },
      ],
    };
  }

  buildRatingNumberChartOptions(): Options {
    const ratings = this.byDay;
    return {
      title: null,
      xAxis: {
        categories: ratings.map(r => this.dateFns.format(parseInt(r.date, 10), 'PP')),
      },
      yAxis: {
        title: null,
      },
      series: [
        {
          type: 'column',
          name: this.transloco.translate('be_display.number_of_rating'),
          showInLegend: false,
          data: ratings.map(r => +(r.no_of_reviews)),
          color: '#1677FF',
          dataLabels: {
            align: 'center',
            enabled: true,
            useHTML: true,
            color: '#1677FF',
          },
        },
      ],
    };
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    const body = this.buildRequest();
    this.updateLocationAndState(body);
  }


  private updateLocationAndState(body: IFeedbackOverview) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'sites', 'displays'],
    );
    ['sites', 'displays'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): IFeedbackOverview {
    const value = formValue || this.filterForm.value;
    const { dateRange, sites, displays } = value;

    let dateRangeSelected: {
      from?: number;
      to?: number;
    };
    if (dateRange && Array.isArray(dateRange) && dateRange.length === 2) {
      dateRangeSelected = {
        from: +startOfDay(dateRange[0]),
        to: +endOfDay(dateRange[1]),
      };
    } else {
      dateRangeSelected = {};
    }
    return {
      ...dateRangeSelected,
      sites: sites || null,
      displays: displays || null,
    } as IFeedbackOverview;
  }

}
