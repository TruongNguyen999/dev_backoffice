import { Location } from '@angular/common';
import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BaseRoutedComponent,
  BrAfterParseLocation,
  BrOnInit,
  BrOnSameNavigation,
  IRouterState,
} from '@bo/bo-router/base-routed.component';
import { MarketingService } from '@bo/core/services/data';
import { NewsService } from '@bo/core/services/data/news.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { arrayToStringOrNull, stringToArrayOrNull, stringToNumber } from '@bo/shared/utils/converter';
import { compareAsc, endOfDay, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { finalize, switchMap, takeUntil } from 'rxjs/operators';
import { INewsRequest } from '../../../../../../../libs/models-v1/src/lib/news';

@Component({
  selector: 'be-news-posts',
  templateUrl: './news-posts.component.html',
  styleUrls: ['./news-posts.component.scss']
})
export class NewsPostsComponent extends BaseRoutedComponent implements BrOnInit, BrAfterParseLocation, BrOnSameNavigation, OnDestroy {

  rows: IRowData[] = [];
  rowTotal: IRowData;
  numberOfRows = 0;
  pageSize = 10;
  isLoading = false;
  isExporting = false;
  readonly reportId = 'news-posts';
  page = 1;
  allColumns: ITableColumn[] = [];

  destroyed$ = new Subject<void>();
  filterForm: FormGroup;

  @ViewChild('renderCellAction', { static: true })
  renderCellAction: TemplateRef<ICellContext>;

  @ViewChild('renderCellImage', { static: true })
  renderCellImage: TemplateRef<ICellContext>;

  @ViewChild('renderCellStatus', { static: true })
  renderCellStatus: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private fb: FormBuilder,
    private newsService: NewsService,
    activatedRoute: ActivatedRoute,
    location: Location,
    router: Router,
  ) {
    super(router, activatedRoute, location);
  }

  brOnInit() {
    this.header.title = 'news.posts';
    this.allColumns = this.getAllColumns();
    this.filterForm = this.fb.group({
      search_text: '',
      categories: null,
      dateRange: null,
    });
  }

  brAfterParseLocation({ query }: IRouterState): void {
    let { from, to, page = 1} = query;
    const { categories, search_text } = query;

    from = stringToNumber(from);
    to = stringToNumber(to);
    page = stringToNumber(page);

    const dateFrom = from ? new Date(from) : 0;
    const dateTo = to ? new Date(to) : 0;
    let dateRange = [];
    if(dateFrom && compareAsc(dateFrom, dateTo) === -1) {
      dateRange = [dateFrom, dateTo];
    }
    const pendingValue = {
      dateRange,
      categories: stringToArrayOrNull(categories),
      search_text
    };
    this.filterForm.patchValue(pendingValue);
    const body = this.buildRequest(pendingValue);
    this.getReportData(body, page);
  }

  brOnSameNavigation(): void {
    this.getReportData();
  }

  getReportData(body?: INewsRequest, page = 1) {
    body = body || this.buildRequest();
    this.getReport(body, page);
  }

  getReport(request: any, page = 1){
    this.isLoading = true;
    this.newsService.getNews({...request, page, size: this.pageSize })
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$)
      ).subscribe(({ rows, meta}) => {
      if(rows && Array.isArray(rows)) {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
      }
      this.page = page;
    })
  };

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onSubmit() {
    const body = this.buildRequest();
    this.updateLocationAndState(body);
  }

  gotoPage(page = 1) {
    const body = this.buildRequest();
    this.updateLocationAndState({
      ...body,
      page,
    });
  }

  private updateLocationAndState(body: INewsRequest) {
    const query = this.mergeQuery(
      body,
      ['from', 'to', 'search_text', 'categories', 'page']
    );
    ['categories'].forEach(key => {
      if (body[key]) {
        query[key] = arrayToStringOrNull(body[key]);
      }
    });
    this.updateCurrentLocation({
      queryParams: query,
    });
  }

  buildRequest(formValue?: any): INewsRequest {
    const value = formValue || this.filterForm.value;
    const { dateRange, search_text, categories } = value;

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
      search_text: search_text || null,
      categories: categories || null,
    } as INewsRequest;
  }

  onDeletePost(id) {
    this.isLoading = true;
    this.newsService.saveNews({
      deleted: 1,
      id
    }).subscribe(() => this.getReportData(null, this.page))
  }

  private getAllColumns(): ITableColumn [] {
    return [
      {
        title: 'news.image',
        key: 'image',
        templateRef: this.renderCellImage,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'news.vi_category',
        key: 'category_title_vi',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'news.en_category',
        key: 'category_title_en',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'news.created_date',
        key: 'created_at',
        dataType: TABLE_DATA_TYPES.DATE,
        defaultShow: true,
      },
      {
        title: 'news.vi_name',
        key: 'description_vi',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'news.en_name',
        key: 'description_en',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'status',
        key: 'status',
        templateRef: this.renderCellStatus,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
      {
        title: 'action',
        key: '',
        templateRef: this.renderCellAction,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
    ];
  }
}
