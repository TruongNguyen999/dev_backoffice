import { ChangeDetectorRef, ContentChildren, EventEmitter, Input, OnChanges, Output, QueryList, SimpleChanges } from '@angular/core';
import { BeGridComponent, ColComponent } from '@bepos/web-ui';
import { IRowData } from '@bo/shared/models/table';

export abstract class BaseTable implements OnChanges {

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

  @Input() withConfigColumns = false;
  @Input() reportId: string;
  @Input() showIndex = false;
  @Input() showCheckbox = false;

  @Input() set rowTotal(v: IRowData) {
    if (!v) return;
    this.dataSet.push({ ...v, __isTotalRow: true });
  }

  @Output() onPageIndexChange = new EventEmitter<number>();
  @Output() onSortChange = new EventEmitter<{ key: string, direction: string }>();

  @ContentChildren(ColComponent) columns: QueryList<ColComponent>;
  protected _displayColumns: ColComponent[] = [];

  isVisibleColumnSetting = false;

  abstract onDisplayColumnsChanged(cols: ColComponent[]);

  constructor(protected cdr: ChangeDetectorRef) {}

  ngAfterContentInit(): void {
    this._displayColumns = this.columns.toArray();
     this.cdr.detectChanges(); // tránh ExpressionChangedAfterItHasBeenCheckedError
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (!this.reportId) {
      throw new Error('Missing required field reportId');
    }
  }

  get displayColumns(): ColComponent[] {
    return this._displayColumns;
  }

  openColumnsSetting() {
    this.isVisibleColumnSetting = true;
  }

  closeColumnsSetting() {
    this.isVisibleColumnSetting = false;
  }
}
