import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { buildAlignmentMemo, buildCellData } from '@bo/shared/components/table/utils';
import { compareFnAsc, ICellData, IDisplayRowData, IRowData, ITableColumn } from '@bo/shared/models/table';
import { memoize } from 'lodash-es';
import { NzTableComponent } from 'ng-zorro-antd';

@Component({
  selector: 'be-flat-table',
  templateUrl: './flat-table.component.html',
  styleUrls: ['./flat-table.component.scss']
  // changeDetection: ChangeDetectionStrategy.OnPush, // TODO: support OnPush
})
export class FlatTableComponent implements OnInit, OnChanges {
  @Input() showCheckbox = false;
  @Input() showIndex = false;
  @Input() indexHeaderTemplate: TemplateRef<any>;
  @Input() columns: ITableColumn[] = [];
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() rows: IRowData[] = [];
  @Input() rowTotal: IRowData = {};
  @Input() totalText = 'Total';
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() useFrontPagination = true;
  @Input() isShowSizeChanger = true;

  @Input() isBordered = true;
  @Input() size: 'small' | 'middle' | 'default' = 'default';
  @Input() dynamicColumns: ITableColumn[] = [];

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() selectAll = new EventEmitter<boolean>();
  @Output() checkedChange = new EventEmitter<{ index: number; checked: boolean }>();

  // internal
  buildAlignment = memoize(buildAlignmentMemo);
  isAllDisplayDataChecked = false;
  isIndeterminate = false;
  checkedRows: { [key: string]: boolean } = {};
  displayColumns: ITableColumn[] = [];
  displayRows: IDisplayRowData<ICellData>[] = [];
  currentPageData: any[] = [];
  displayRowTotal: IDisplayRowData<ICellData>;
  withRowTotal = false;

  @ViewChild(NzTableComponent, {
    static: true
  })
  public flatTable: NzTableComponent<IDisplayRowData<ICellData>>;

  constructor() { }

  ngOnInit() { }

  ngOnChanges(changes: SimpleChanges): void {
    const colsKey = 'columns';
    const dynamicColsKey = 'dynamicColumns';
    const rowsKey = 'rows';
    const rowTotalKey = 'rowTotal';
    if (colsKey in changes || dynamicColsKey in changes) {
      this.buildColumns();
    }
    if (rowsKey in changes) {
      this.buildRowsData(this.displayColumns);
    }
    if (rowTotalKey in changes) {
      this.buildRowTotal(this.displayColumns);
    }
  }

  currentPageDataChange(event: any[]) {
    this.currentPageData = event;
    this.refreshStatus();
  }

  checkAll(value: boolean): void {
    this.isAllDisplayDataChecked = value;
    this.isIndeterminate = false;

    if (this.currentPageData) {
      this.currentPageData.forEach((item, index) => {
        this.checkedRows[index] = value;
        this.checkedChange.emit({ index, checked: value });
      });
    }

    this.selectAll.emit(value);
  }

  onItemCheckedChange(index: number, checked: boolean): void {
    this.checkedChange.emit({ index, checked });
    this.checkedRows[index] = checked;
    this.refreshStatus();
  }

  refreshStatus(): void {
    if (!this.currentPageData) return;

    const allChecked = this.currentPageData.every((_, index) => this.checkedRows[index]);
    const allUnchecked = this.currentPageData.every((_, index) => !this.checkedRows[index]);

    this.isAllDisplayDataChecked = allChecked;
    this.isIndeterminate = !allChecked && !allUnchecked;
  }

  private buildColumns() {
    this.columns = this.columns || [];
    this.dynamicColumns = this.dynamicColumns || [];
    let columns = this.columns.sort(compareFnAsc);
    columns = columns.map(col => {
      return {
        ...col,
        propName: col.propName || col.key
      };
    });
    columns = [...columns, ...this.dynamicColumns];
    this.buildRowsData(columns);
    this.buildRowTotal(columns);
    this.displayColumns = columns;
  }
  private buildRowsData(columns: ITableColumn[]) {
    this.rows = this.rows || [];
    this.displayRows = this.rows.map(row => {
      return this.buildSingleRow(columns, row);
    });
  }
  private buildRowTotal(columns: ITableColumn[]) {
    const row = this.rowTotal;
    this.displayRowTotal = [];
    const values = Object.values(row || {});
    this.withRowTotal = !(
      values.length <= 0 || values.every(value => value == null)
    );
    if (this.withRowTotal) {
      this.displayRowTotal = this.buildSingleRow(columns, row, true);
    }
  }

  private buildSingleRow(
    columns: ITableColumn[],
    row: IRowData,
    isRowTotal = false
  ): IDisplayRowData<ICellData> {
    return columns.map(col => {
      return { ...buildCellData(row, col), isRowTotal };
    });
  }
}
