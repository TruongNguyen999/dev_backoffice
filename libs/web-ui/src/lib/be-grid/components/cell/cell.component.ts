import { Component, Input, OnInit } from '@angular/core';
import { REPORT_COLUMN_TYPES } from '@bepos/web-ui';

@Component({
  // tslint:disable-next-line:component-selector
  selector: '[beGridCell]',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss'],
})
export class CellComponent implements OnInit {

  @Input() beGridCell: REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES.TEXT;
  @Input() data;
  REPORT_COLUMN_TYPES = REPORT_COLUMN_TYPES;

  constructor() {
  }

  ngOnInit() {
  }

}
