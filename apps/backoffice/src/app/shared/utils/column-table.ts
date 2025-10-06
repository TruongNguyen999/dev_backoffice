import { ITableColumn } from '@bo/shared/models/table';
import { TranslocoService } from '@ngneat/transloco';

export function getColumns(remoteColumns: ITableColumn[], allColumns: ITableColumn[], transloco: TranslocoService) {
  const cols = [];
  if ((remoteColumns || []).length <= 0) {
    allColumns.forEach(col => {
      if (col.locked || col.defaultShow) {
        cols.push({
          header: col.title,
          name: col.key,
          type: col.dataType
        });
      }
    })
  } else {
    remoteColumns.forEach(col => {
      const found = allColumns.find(c => c.key === col.key);
      if (found) {
        cols.push({
          header: found.title,
          name: found.key,
          type: found.dataType
        });
      }
    })
  }
  return cols;
}

export function normalizeDataToUpdate(col: ITableColumn): Pick<ITableColumn, 'title' | 'key' | 'dyanmicTitle'> {
  const { dyanmicTitle } = col;
  return {
    title: col.title,
    dyanmicTitle: dyanmicTitle ? dyanmicTitle : col.title,
    key: col.key
  };
}


export function transformColumns(col: ITableColumn, transloco: TranslocoService, overrideDefaultShow = false): ITableColumn {
  return {
    ...col,
    defaultShow: overrideDefaultShow ? true : !!col.defaultShow,
    dyanmicTitle: col.title,
    title: col.title
  };
}
