import { Options } from '@bepos/web-ui';
import {
  compareFnAsc,
  ICellData,
  IRowData,
  ITableColumn,
  ITableConfigLabel,
  TABLE_DATA_TYPES
} from '@bo/shared/models/table';

export function buildRouterLink(
  routerLink: string | string[] | any[]
): string | string[] | any[] {
  if (typeof routerLink === 'string') {
    return routerLink;
  } else if (Array.isArray(routerLink)) {
    return routerLink.filter(r => Boolean(r));
  }
  return '';
}

export function buildCellData(row: IRowData, col: ITableColumn) {
  const propName = col.propName || col.key;
  const cellData: ICellData = {
    data: row[propName],
    colDef: col
  };

  if (
    col.dataType === TABLE_DATA_TYPES.CUSTOM &&
    typeof col.render === 'function'
  ) {
    cellData.data = col.render(row, col) as string;
  }
  if (col.dataType === TABLE_DATA_TYPES.TEMPLATE) {
    cellData.template = {
      ref: col.templateRef,
      context: {
        $implicit: cellData.data,
        row: row,
        col: col
      }
    };

    if(col.totalTemplateRef){
      cellData.totalTemplate = {
        ref: col.totalTemplateRef,
        context: {
          $implicit: cellData.data,
          row: row,
          col: col
        }
      };
    }
  }
  return cellData;
}

export function buildAlignmentMemo(col: ITableColumn) {
  return {
    'text-right':
      col.align === 'right' ||
      (!col.align &&
        (col.dataType === TABLE_DATA_TYPES.CURRENCY ||
          col.dataType === TABLE_DATA_TYPES.NUMBER ||
          col.dataType === TABLE_DATA_TYPES.PERCENT)),
    'text-center': col.align === 'center',
    'text-left':
      col.align === 'left' ||
      (!col.align &&
        (col.dataType === TABLE_DATA_TYPES.TEXT ||
          col.dataType === TABLE_DATA_TYPES.DATE ||
          col.dataType === TABLE_DATA_TYPES.DATETIME ||
          col.dataType === TABLE_DATA_TYPES.TIME))
  };
}

export function buildConfigColumns(allColumns: ITableColumn[], displayColumns: ITableColumn[], labels: ITableConfigLabel = {
  left: '',
  right: ''
}) {
  allColumns = allColumns.sort(compareFnAsc);
  displayColumns = displayColumns.sort(compareFnAsc);

  const leftCols: ITableColumn[] = [];
  const rightCols: ITableColumn[] = [
    ...displayColumns
  ];

  allColumns.forEach(col => {
    if (!rightCols.find(rCol => rCol.key === col.key)) {
      leftCols.push(col);
    }
  });

  const leftBoxes: Options = {
    label: labels.left,
    boxes: leftCols.map(col => {
      return {
        locked: col.locked,
        label: col.title,
        order: col.order,
        value: col
      };
    })
  };

  const rightBoxes: Options = {
    label: labels.right,
    boxes: rightCols.map(col => {
      return {
        locked: col.locked,
        label: col.title,
        order: col.order,
        value: col
      };
    })
  };

  return {
    left: leftBoxes,
    right: rightBoxes
  };
}
