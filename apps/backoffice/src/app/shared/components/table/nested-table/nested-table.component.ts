import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { buildAlignmentMemo, buildCellData } from '@bo/shared/components/table/utils';
import {
  compareFnAsc,
  INestedNodeData,
  INestedNodeRowData, IRowData,
  ITableColumn,
  ITreeNodeRowData,
} from '@bo/shared/models/table';
import { normalizeArray } from '@bo/shared/utils/normalize';
import { memoize } from 'lodash-es';
import { NzTableComponent } from 'ng-zorro-antd';

@Component({
  selector: 'be-nested-table',
  templateUrl: './nested-table.component.html',
  styleUrls: ['./nested-table.component.scss']
})
export class NestedTableComponent implements OnInit, OnChanges {
  @Input() parentColumns: ITableColumn[] = [];
  @Input() childrenColumns: ITableColumn[] = [];
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() rows: INestedNodeData[] = [];
  @Input() rowTotal: IRowData = {};
  // @Input() totalText = 'Total';
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() useFrontPagination = true;
  @Input() isShowSizeChanger = true;

  @Input() isBordered = true;
  @Input() size: 'small' | 'middle' | 'default' = 'default';

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() selectAll = new EventEmitter<boolean>();

  @ViewChild('parentTbl', { static: true })
  parentTable: NzTableComponent<INestedNodeRowData>;


  // internal
  buildAlignment = memoize(buildAlignmentMemo);
  parentDisplayColumns: ITableColumn[] = [];
  childrenDisplayColumns: ITableColumn[] = [];
  displayRows: INestedNodeRowData[] = [];

  displayRowTotal: ITreeNodeRowData;
  withRowTotal = false;

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const parentColsKey = 'parentColumns';
    const childColsKey = 'childrenColumns';
    const rowsKey = 'rows';
    if (parentColsKey in changes) {
      this.buildParentColumns();
      this.buildRowsData();
      this.buildRowTotal();
    }
    if (childColsKey in changes) {
      this.buildChildColumns();
      this.buildRowsData();
    }
    if (rowsKey in changes) {
      this.buildRowsData();
      this.buildRowTotal();
    }
  }

  currentPageDataChange(event: any[]) {
    // console.log(event);
  }

  // private section
  private buildParentColumns() {
    this.parentColumns = normalizeArray(this.parentColumns);
    let columns = this.parentColumns.sort(compareFnAsc);
    columns = columns.map(col => {
      return {
        ...col,
        propName: col.propName || col.key
      };
    });
    this.parentDisplayColumns = columns;
  }

  private buildRowsData() {
    this.rows = normalizeArray(this.rows);
    this.displayRows = this.rows.map(row => {
      const children = normalizeArray(row.children);
      return {
        ...row,
        cellsData: this.parentDisplayColumns.map(col =>
          buildCellData(row.rowData, col)
        ),
        children: children.map(childRow => {
          return this.childrenDisplayColumns.map(col => buildCellData(childRow, col));
        })
      };
    });
  }

  private buildChildColumns() {
    this.childrenColumns = normalizeArray(this.childrenColumns);
    let columns = this.childrenColumns.sort(compareFnAsc);
    columns = columns.map(col => {
      return {
        ...col,
        propName: col.propName || col.key
      };
    });
    this.childrenDisplayColumns = columns;
  }

  private buildRowTotal() {
    const row = this.rowTotal;
    this.displayRowTotal = {};
    const values = Object.values(row || {});
    this.withRowTotal = !(values.length <= 0 || values.every(value => value == null));
    if (this.withRowTotal) {
      this.displayRowTotal.cellsData = this.parentDisplayColumns.map(col => {
        return buildCellData(row, col);
      });
    }
  }
}
