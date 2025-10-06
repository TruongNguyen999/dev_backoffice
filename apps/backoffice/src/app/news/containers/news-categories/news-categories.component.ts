import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NewsService } from '@bo/core/services/data/news.service';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-news-categories',
  templateUrl: './news-categories.component.html',
  styleUrls: ['./news-categories.component.scss'],
})
export class NewsCategoriesComponent implements OnInit, OnDestroy {

  rows: IRowData[] = [];
  rowTotal: IRowData;
  allColumns: ITableColumn[] = [];
  isLoading = false;
  isExporting = false;
  pageSize = 10;
  page = 1;
  numberOfRows = 0;
  readonly reportId = 'new-categories';
  destroyed$ = new Subject<void>();

  @ViewChild('renderCellAction', { static: true })
  renderCellAction: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private newsService: NewsService,
  ) {
  }

  ngOnInit() {
    this.header.title = 'news.categories';
    this.allColumns = this.getAllColumns();
    this.getReport()
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getReport(page = 1) {
    this.isLoading = true;
    this.newsService.getNewsCategories()
      .pipe(
        finalize(() => this.isLoading = false),
        takeUntil(this.destroyed$),
      ).subscribe(({ rows, meta }) => {
      if (rows && Array.isArray(rows)) {
        this.rows = rows;
        this.rowTotal = meta.agg;
        this.numberOfRows = +this.rowTotal.no_of_rows;
      }
      this.page = page;
    });
  };

  onDeletePost(id) {
    this.isLoading = true;
    this.newsService.saveNewsCategory({
      deleted: 1,
      id
    }).subscribe(() => this.getReport(this.page))
  }

  private getAllColumns(): ITableColumn [] {
    return [
      {
        title: 'news.display_order',
        key: 'display_order',
        dataType: TABLE_DATA_TYPES.NUMBER,
        defaultShow: true,
        align: 'left',
      },
      {
        title: 'news.vi_category',
        key: 'title_vi',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'news.en_category',
        key: 'title_en',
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
        title: 'action',
        key: 'duration',
        templateRef: this.renderCellAction,
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        defaultShow: true,
      },
    ];
  }

}
