import { ChangeDetectorRef, Component, EventEmitter, OnChanges, Output } from '@angular/core';
import { ColComponent } from '@bepos/web-ui/lib/be-grid/components/col/col.component';
import { BaseTable } from '@bo/shared/components/table-v2/base-table';

@Component({
  selector: 'be-flat-table-v2',
  templateUrl: './be-flat-table.component.html',
  styleUrls: ['./be-flat-table.component.scss'],
})
export class BeFlatTableComponent extends BaseTable implements OnChanges {

  //displayColumns: ColComponent[] = [];

  @Output() onRowSelectionChange = new EventEmitter<any>();
  @Output() onSelectAll = new EventEmitter<boolean>();

  constructor(protected cdr: ChangeDetectorRef) {
    super(cdr);
  }

  onDisplayColumnsChanged(cols: ColComponent[]) {
    //this.displayColumns = cols;
  }

  handleRowSelectionChange(row: any) {
    this.onRowSelectionChange.emit(row);
  }

  handleSelectAll(checked: boolean) {
    if (this.dataSet) {
      // Cập nhật trạng thái selected cho tất cả các row (không bao gồm __isTotalRow)
      this.dataSet.forEach(row => {
        if (!row['__isTotalRow']) {
          row.selected = checked;
        }
      });
    }
    this.onSelectAll.emit(checked);
  }

  get isAllSelected(): boolean {
    if (!this.dataSet || this.dataSet.length === 0) return false;
    const selectableRows = this.dataSet.filter(row => !row['__isTotalRow']);
    return selectableRows.length > 0 && selectableRows.every(row => row.selected);
  }

  get isIndeterminate(): boolean {
    if (!this.dataSet || this.dataSet.length === 0) return false;
    const selectableRows = this.dataSet.filter(row => !row['__isTotalRow']);
    const selectedCount = selectableRows.filter(row => row.selected).length;
    return selectedCount > 0 && selectedCount < selectableRows.length;
  }
}
