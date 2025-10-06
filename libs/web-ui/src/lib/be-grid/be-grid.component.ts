import { Component, ContentChild, ContentChildren, EventEmitter, Input, Output, QueryList } from '@angular/core';
import { ColComponent } from '@bepos/web-ui/lib/be-grid/components/col/col.component';
import { ExpandedComponentTemplate } from '@bepos/web-ui/lib/be-grid/directives/expanded-component.directive';

@Component({
  selector: 'be-grid',
  templateUrl: './be-grid.component.html',
  styleUrls: ['./be-grid.component.scss'],
})
export class BeGridComponent {

  toShortenSortDirection = {
    descend: 'desc',
    ascend: 'asc',
  };

  fromShortenSortDirection = {
    desc: 'descend',
    asc: 'ascend',
  };

  mapOfExpandData: { [key: string]: boolean } = {};

  @Input() dataSet!: any[];
  @Input() isLoading!: boolean;
  @Input() clientPagination = false;
  @Input() totalRows: number;
  @Input() pageSize = 10;
  @Input() pageIndex = 1;
  @Input() gridSize = 'middle';
  @Input() bordered = true;
  @Input() expandable = false;

  @Input() sortField: string;
  @Input() sortDirection: string;

  @Output() onPageIndexChange = new EventEmitter<number>();
  @Output() onSortChange = new EventEmitter<{ key: string, direction: string }>();

  @ContentChildren(ColComponent) columns: QueryList<ColComponent>;
  @ContentChild(ExpandedComponentTemplate, { static: true }) expandedComponent: ExpandedComponentTemplate;

  get mapOfSort() {
    return {
      [this.sortField || null]: this.fromShortenSortDirection[this.sortDirection] || null
    };
  }

  getColumns() {
    return this.columns.map(c => c);
  }

  sort(sortName: string, direction: string) {
    this.onSortChange.emit({ key: sortName, direction: this.toShortenSortDirection[direction] || null });
  }

}
