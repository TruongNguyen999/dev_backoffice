import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { BaseTableContainer } from '@bo/shared/components/table/base-table-container';
import { buildConfigColumns } from '@bo/shared/components/table/utils';
import { INestedNodeData, IRowData, ITableColumn } from '@bo/shared/models/table';
import { normalizeArray } from '@bo/shared/utils/normalize';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd';

@Component({
  selector: 'be-nested-table-container',
  templateUrl: './nested-table-container.component.html',
  styleUrls: ['./nested-table-container.component.scss']
})
export class NestedTableContainerComponent extends BaseTableContainer
  implements OnInit, OnChanges {
  @Input() parentColumns: ITableColumn[] = [];
  @Input() childrenColumns: ITableColumn[] = [];
  @Input() rows: INestedNodeData[] = [];
  @Input() rowTotal: IRowData = {};

  displayParentColumns: ITableColumn[] = [];
  displayChildrenColumns: ITableColumn[] = [];

  constructor(
    modalService: NzModalService,
    transloco: TranslocoService
  ) {
    super(modalService, transloco);
  }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('parentColumns' in changes) {
      this.displayParentColumns = (this.parentColumns || [])
        .filter(col => col.defaultShow || col.locked)
        .map(col => {
          return {
            ...col,
            propName: col.propName || col.key
          };
        });
    }
    if ('childrenColumns' in changes) {
      this.displayChildrenColumns = (this.childrenColumns || [])
        .filter(col => col.defaultShow || col.locked)
        .map(col => {
          return {
            ...col,
            propName: col.propName || col.key
          };
        });
    }
  }

  buildColumnsSetting() {
    const parentColumns = normalizeArray(this.parentColumns);
    const displayParentColumns = normalizeArray(this.displayParentColumns);
    return buildConfigColumns(parentColumns, displayParentColumns, this.labels);
  }
}
