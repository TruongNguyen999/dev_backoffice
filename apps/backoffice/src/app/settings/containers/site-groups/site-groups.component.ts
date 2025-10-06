import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-site-groups',
  templateUrl: './site-groups.component.html',
  styleUrls: ['./site-groups.component.scss']
})
export class SiteGroupsComponent implements OnInit, OnDestroy {

  rows: IRowData[] = [];
  numberOfRows = 0;
  isLoading = false;
  readonly reportId = 'site-groups';
  allColumns: ITableColumn[] = [];

  destroyed$ = new Subject<void>();

  @ViewChild('renderCellAction', { static: true }) renderCellAction: TemplateRef<ICellContext>;

  constructor(
    private header: HeaderService,
    private siteService: SiteService,
  ) { }

  ngOnInit() {
    this.header.title = 'site_groups';
    this.allColumns = this.getAllColumns();
    this.getSiteGroups();
  }

  ngOnDestroy() {
    this.header.title = '';
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  getSiteGroups() {
    this.isLoading = true;
    this.siteService.getAllSiteGroup({page: 1, limit: 10000})
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.isLoading = false)
      )
      .subscribe(res => {
        if (res && res['data']) {
          const { siteGroups: rows = [] } = res['data'] || {};
          if (rows && Array.isArray(rows)) {
            this.rows = rows;
          }
        }
      });
  }

  private getAllColumns(): ITableColumn[] {
    return [
      {
        title: 'site_groups',
        key: 'name',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'notes',
        key: 'notes',
        dataType: TABLE_DATA_TYPES.TEXT,
        defaultShow: true,
      },
      {
        title: 'action',
        key: 'action',
        dataType: TABLE_DATA_TYPES.TEMPLATE,
        templateRef: this.renderCellAction,
        defaultShow: true,
      },
    ];
  }

}
