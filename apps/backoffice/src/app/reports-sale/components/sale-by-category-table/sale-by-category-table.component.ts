import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { REPORT_IDS } from '@bo/reports/constants/report-ids';
import { ICellContext, IRowData, ITableColumn, TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';

@Component({
  selector: 'be-sale-by-category-table',
  templateUrl: './sale-by-category-table.component.html',
  styleUrls: ['./sale-by-category-table.component.scss']
})
export class SaleByCategoryTableComponent implements OnInit {
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;

  @Input() isLoading = false;
  @Input() rows: IRowData[] = [];
  @Input() rowTotal: IRowData;
  @Input() numberOfRows = 0;
  @Input() pageSize = 10;
  @Input() page = 1;
  @Input() queryParams = {
    sites: null,
    from: null,
    to: null
  };

  @Input() sortField: string;
  @Input() sortDirection: string;
  @Output() fetchData = new EventEmitter<number>();
  @Output() onSort = new EventEmitter<{ key: string; direction: string }>();

  readonly reportId = REPORT_IDS.SALES_BY_CATEGORY;

  constructor() { }

  ngOnInit() {
  }

  goToPage(page = 1) {
    if (this.fetchData) {
      this.fetchData.emit(page);
    }
  }

  onPageChange(page) {
  }
}
