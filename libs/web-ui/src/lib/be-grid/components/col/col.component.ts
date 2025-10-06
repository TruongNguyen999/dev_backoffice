import { Component, ContentChild, Input, OnInit } from '@angular/core';
import {
  GridCellTemplate,
  GridHeaderTemplate,
} from '@bepos/web-ui/lib/be-grid/directives/col.directive';
import { REPORT_COLUMN_TYPES } from '../../models/data-type';

@Component({
  selector: 'be-col',
  template: '',
})
export class ColComponent implements OnInit {
  @Input() id!: string;
  @Input() header!: string;
  @Input() key!: string;
  @Input() type: REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES.TEXT;
  @Input() fixedPosition: 'left' | 'right';
  @Input() sortable: boolean;
  @Input() align: 'left' | 'right' | 'center';
  @Input() showExpand = false;

  @Input()
  @ContentChild(GridCellTemplate, { static: true })
  tplCell!: GridCellTemplate;
  @Input()
  @ContentChild(GridHeaderTemplate, { static: true })
  tplHeader!: GridHeaderTemplate;

  ngOnInit() {
    // this.setAlign();
  }

  setAlign() {
    if (this.align) return;

    if (this.type === 'currency') {
      this.align = 'right';
    }
    this.align = 'left';
  }
}
