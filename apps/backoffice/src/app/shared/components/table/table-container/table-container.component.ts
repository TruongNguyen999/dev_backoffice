import { Component, Input, OnChanges, OnInit, SimpleChanges, TemplateRef, Output, EventEmitter } from '@angular/core';
import { BaseTableContainer } from '@bo/shared/components/table/base-table-container';
import { buildConfigColumns } from '@bo/shared/components/table/utils';
import { normalizeArray } from '@bo/shared/utils/normalize';
import { TranslocoService } from '@ngneat/transloco';
import { NzModalService } from 'ng-zorro-antd';
import { IRowData, ITableColumn, ITreeNodeData } from '../../../models/table';

@Component({
  selector: 'be-table-container',
  templateUrl: './table-container.component.html',
  styleUrls: ['./table-container.component.scss']
})
export class TableContainerComponent extends BaseTableContainer implements OnInit, OnChanges {

  @Input() allColumns: ITableColumn[] = [];
  @Input() rows?: IRowData[] = [];
  @Input() rowTotal?: IRowData;
  @Input() totalText = 'Total';
  @Input() showIndex = false;
  @Input() indexHeaderTemplate: TemplateRef<any>;
  @Input() titleTemplate: TemplateRef<any>;

  // tree data
  @Input() isTreeData = false;
  @Input() treeRows?: ITreeNodeData[] = [];
  @Input() dynamicColumns: ITableColumn[] = [];

  @Output() checkedChange = new EventEmitter<{ index: number; checked: boolean }>();

  constructor(
    modalService: NzModalService,
    transloco: TranslocoService
  ) {
    super(modalService, transloco);
  }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('allColumns' in changes) {
      this.columns = (this.allColumns || []).filter(col => col.defaultShow || col.locked).map(col => {
        return {
          ...col,
          propName: col.propName || col.key
        };
      });
    }
  }

  public buildColumnsSetting() {
    const allColumns = normalizeArray(this.allColumns);
    const columns = normalizeArray(this.columns);
    return buildConfigColumns(allColumns, columns, this.labels);
  }
}
