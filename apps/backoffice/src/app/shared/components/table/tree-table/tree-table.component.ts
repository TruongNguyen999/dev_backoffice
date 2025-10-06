import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { buildAlignmentMemo, buildCellData } from '@bo/shared/components/table/utils';
import {
  compareFnAsc, ICellData, IDisplayRowData,
  ITableColumn,
  ITreeNodeData,
  ITreeNodeRowData,
  TABLE_DATA_TYPES
} from '@bo/shared/models/table';
import { memoize } from 'lodash-es';
import { NzTableComponent } from 'ng-zorro-antd';

/**
 * sample data
 data = [
 {
      key: '1',
      name: 'John Brown sr.',
      age: 60,
      address: 'New York No. 1 Lake Park',
      children: [
        {
          key: '11',
          name: 'John Brown',
          age: 42,
          address: 'New York No. 2 Lake Park'
        },
        {
          key: '12',
          name: 'John Brown jr.',
          age: 30,
          address: 'New York No. 3 Lake Park',
          children: [
            {
              key: '121',
              name: 'Jimmy Brown',
              age: 16,
              address: 'New York No. 3 Lake Park'
            }
          ]
        },
        {
          key: '13',
          name: 'Jim Green sr.',
          age: 72,
          address: 'London No. 1 Lake Park',
          children: [
            {
              key: '131',
              name: 'Jim Green',
              age: 42,
              address: 'London No. 2 Lake Park',
              children: [
                {
                  key: '1311',
                  name: 'Jim Green jr.',
                  age: 25,
                  address: 'London No. 3 Lake Park'
                },
                {
                  key: '1312',
                  name: 'Jimmy Green sr.',
                  age: 18,
                  address: 'London No. 4 Lake Park'
                }
              ]
            }
          ]
        }
      ]
    },
 {
      key: '2',
      name: 'Joe Black',
      age: 32,
      address: 'Sidney No. 1 Lake Park'
    }
 ]
 */

interface IDictionaryTreeNode {
  [key: string]: ITreeNodeRowData[];
}

@Component({
  selector: 'be-tree-table',
  templateUrl: './tree-table.component.html',
  styleUrls: ['./tree-table.component.scss']
})
export class TreeTableComponent implements OnInit, OnChanges {
  @Input() rows: ITreeNodeData[] = [];
  @Input() columns: ITableColumn[] = [];
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() rowTotal: ITreeNodeData = {} as ITreeNodeData;
  @Input() totalText = 'Total';
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() useFrontPagination = true;
  @Input() autoExpand = true;
  @Input() isShowSizeChanger = true;

  @Input() isBordered = true;
  @Input() size: 'small' | 'middle' | 'default' = 'default';
  @Input() dynamicColumns: ITableColumn[] = [];

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() selectAll = new EventEmitter<boolean>();
  @Output() pageSizeChange = new EventEmitter<number>();

  mapOfExpandedData: IDictionaryTreeNode = {} as IDictionaryTreeNode;
  @ViewChild(NzTableComponent, { static: true }) treeTable: NzTableComponent<
    ITreeNodeRowData
  >;
  public displayColumns: ITableColumn[] = [];
  displayRowTotal: ITreeNodeRowData;
  withRowTotal = false;
  buildAlignment = memoize(buildAlignmentMemo);

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    this.mapOfExpandedData = {};
    this.rows = this.rows || [];
    this.rows.forEach(item => {
      this.mapOfExpandedData[item.key] = this.convertTreeToList(item);
    });

    const colsKey = 'columns';
    const dynamicColsKey = 'dynamicColumns';
    const rowsKey = 'rows';
    const rowTotalKey = 'rowTotal';
    if (colsKey in changes || dynamicColsKey in changes) {
      this.buildColumns();
      this.buildRowsData();
      this.buildRowTotal();
    }
    if (rowsKey in changes) {
      this.buildRowsData();
    }
    if (rowTotalKey in changes) {
      this.buildRowTotal();
    }
  }

  ngOnInit(): void {}

  collapse(
    array: ITreeNodeRowData[],
    data: ITreeNodeRowData,
    $event: boolean
  ): void {
    if ($event === false) {
      if (data.children) {
        data.children.forEach(d => {
          const target = array.find(a => a.key === d.key);
          target.expand = false;
          this.collapse(array, target, false);
        });
      } else {
        return;
      }
    }
  }

  convertTreeToList(root: ITreeNodeRowData): ITreeNodeRowData[] {
    const stack: ITreeNodeRowData[] = [];
    const array: ITreeNodeRowData[] = [];
    stack.push({ ...root, level: 0, expand: this.autoExpand });

    while (stack.length !== 0) {
      const node = stack.pop();
      const { children } = node;
      node.expandable = children && children.length > 0;

      array.push(node);
      if (children) {
        for (let i = children.length - 1; i >= 0; i--) {
          stack.push({
            ...children[i],
            level: node.level + 1,
            expand: false,
            parent: node
          });
        }
      }
    }

    return array;
  }

  currentPageDataChange($event: any[]) {}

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
    this.displayColumns = columns;
  }

  private buildRowsData() {
    const entries = Object.entries(this.mapOfExpandedData || {});
    entries.forEach(([key, entry]) => {
      entry.forEach(row => {

        row.cellsData = this.displayColumns.map(col => {
          return buildCellData(row, col);
        });
      });
    });

  }

  private buildRowTotal() {
    const row = this.rowTotal;
    this.displayRowTotal = {};
    const values = Object.values(row || {});
    this.withRowTotal = !(values.length <= 0 || values.every(value => value == null));
    if (this.withRowTotal) {
      this.displayRowTotal.cellsData = this.displayColumns.map(col => {
        return buildCellData(row, col);
      });
    }
  }
}
