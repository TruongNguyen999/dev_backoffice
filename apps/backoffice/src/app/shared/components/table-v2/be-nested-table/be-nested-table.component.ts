import {
  ChangeDetectorRef,
  Component,
  ContentChildren,
  Input,
  OnChanges,
  QueryList,
  SimpleChanges,
} from '@angular/core';
import { ColComponent } from '@bepos/web-ui';
import { BaseTable } from '@bo/shared/components/table-v2/base-table';
import {
  ChildColTemplate,
  ParentColTemplate,
} from '@bo/shared/components/table-v2/be-nested-table/be-nested-table.directive';

@Component({
  selector: 'be-nested-table-v2',
  templateUrl: './be-nested-table.component.html',
  styleUrls: ['./be-nested-table.component.scss'],
})
export class BeNestedTableComponent extends BaseTable implements OnChanges {

  @Input() childrenKey;

  @ContentChildren(ParentColTemplate) parentColumns: QueryList<ParentColTemplate>;
  @ContentChildren(ChildColTemplate) childColumns: QueryList<ChildColTemplate>;

  displayParentColumns: ColComponent[] = [];

  constructor(protected cdr: ChangeDetectorRef) {
    super(cdr);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.childrenKey) {
      throw new Error('Missing required field childrenKey');
    }
  }

  onDisplayColumnsChanged(cols: ColComponent[]) {
    //this.displayParentColumns = cols;
  }

}
