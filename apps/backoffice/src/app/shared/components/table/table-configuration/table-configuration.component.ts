import { Component, OnInit } from '@angular/core';
import { BoxChange, BoxItem, Options } from '@bepos/web-ui';
import { compareFnAsc } from '@bo/shared/models/table';

@Component({
  selector: 'be-table-configuration',
  templateUrl: './table-configuration.component.html',
  styleUrls: ['./table-configuration.component.scss']
})
export class TableConfigurationComponent implements OnInit {
  left: Options;
  right: Options;

  colChanged = false;
  newOrder: {
    left: BoxItem[];
    right: BoxItem[];
  };

  constructor() { }

  ngOnInit() {
  }

  boxesChange(event: BoxChange) {
    this.colChanged = true;
    this.newOrder = {
      left: event.left.sort(compareFnAsc),
      right: event.right.sort(compareFnAsc)
    };
  }
}
