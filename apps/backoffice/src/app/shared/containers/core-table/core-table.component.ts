import {
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { Language } from '@bo/core/constants/languages';
import { AppContext } from '@bo/core/services/app-context.service';
import { EmployeeService } from '@bo/core/services/data/firestore/employee.service';
import {
  compareFnAsc,
  ICustomRender,
  IRowData,
  ITableColumn,
  ITreeNodeData,
} from '@bo/shared/models/table';
import {
  normalizeDataToUpdate,
  transformColumns,
} from '@bo/shared/utils/column-table';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, of, Subject } from 'rxjs';
import {
  first,
  map,
  mergeMap,
  startWith,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs/operators';

@Component({
  selector: 'be-core-table',
  templateUrl: './core-table.component.html',
  styleUrls: ['./core-table.component.scss'],
  // tslint:disable-next-line:no-host-metadata-property
  host: {
    class: 'be-core-table',
  },
})
export class CoreTableComponent implements OnInit, OnDestroy, OnChanges {
  @Input() title = null;
  @Input() reportId: string;
  @Input() showCheckbox = false;
  @Input() showHeaderCheckbox = false;
  @Input() allColumns: ITableColumn[] = [];
  @Input() isLoading = false;
  @Input() numberOfRows?: number;
  @Input() page?: number;
  @Input() rows: IRowData[] = [];
  @Input() rowTotal: IRowData = {};
  @Input() pageSize = 10;
  @Input() customHeader: TemplateRef<any>;
  @Input() pageSizeOptions: number[] = [10, 20, 30, 40, 50];
  @Input() withConfigColumns = true;
  @Input() labels = {
    left: '',
    right: '',
  };
  @Input() useFrontPagination: boolean;
  @Input() isShowSizeChanger = false; // default for now

  @Input() isBordered = false;
  @Input() size: 'small' | 'middle' | 'default' = 'middle';
  @Input() isOptimisticUpdate = true;

  @Input() customRenders: ICustomRender[] = [];

  // tree data
  @Input() isTreeData = false;
  @Input() treeRows?: ITreeNodeData[] = [];

  @Input() dynamicColumns: ITableColumn[] = [];

  @Input() wrapInCard = true;

  @Input() showIndex = true;

  @Input()
  set indexHeaderTemplate(v: TemplateRef<any>) {
    if (v) {
      this.indexHeaderTemplateToBind = v;
    } else {
      this.indexHeaderTemplateToBind = this.defaultHeaderTmp;
    }
  }

  @Output() fetchData = new EventEmitter<{ page?: number }>();
  @Output() selectAll = new EventEmitter<boolean>();
  @Output() checkedChange = new EventEmitter<{ index: number; checked: boolean }>();
  @Output() headerCheckboxChange = new EventEmitter<boolean>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() columnsOrderChanged = new EventEmitter<{
    oldCols: ITableColumn[];
    newCols: ITableColumn[];
  }>();

  @ViewChild('defaultHeaderTmp', { static: true })
  defaultHeaderTmp: TemplateRef<any>;
  @ContentChild('titleTemplate', { static: true }) titleTemplate: TemplateRef<
    ElementRef
  >;

  destroyed$ = new Subject<void>();
  indexHeaderTemplateToBind: TemplateRef<any>;

  allColumnsToBind: ITableColumn[] = [];

  isHeaderChecked = false;
  isHeaderIndeterminate = false;

  constructor(
    private appCtx: AppContext,
    private empService: EmployeeService,
    private transloco: TranslocoService,
  ) { }

  onHeaderCheckboxChange(checked: boolean) {
    this.isHeaderChecked = checked;
    this.isHeaderIndeterminate = false;
    this.headerCheckboxChange.emit(checked);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.reportId) {
      throw new Error('Missing required field reportId');
    }
  }

  ngOnInit() {
    if (this.indexHeaderTemplateToBind == null) {
      this.indexHeaderTemplateToBind = this.defaultHeaderTmp;
    }
    const lang$ = this.transloco.langChanges$.pipe(
      startWith<Language>(this.transloco.getActiveLang() as Language),
      switchMap(lang => this.transloco.selectTranslation(lang)),
    );
    // const columns$ = this.appCtx.employeeId$.pipe(
    //   first(),
    //   switchMap(empId =>
    //     this.empService.getColumnSettingsForReport(empId, this.reportId)
    //   ),
    //   map(x => (x && x.columns ? x.columns : []))
    // );
    const columns$ = of(this.allColumns);
    combineLatest([lang$, columns$])
      .pipe(
        tap(() => {
          // transform column with title translated
          this.allColumnsToBind = this.allColumns.map(col =>
            transformColumns(col, this.transloco),
          );
        }),
        map(([lang, columnsRemote]) => {
          // transform remote column with title translated
          return columnsRemote.map(col =>
            transformColumns(col, this.transloco, true),
          );
        }),
        takeUntil(this.destroyed$),
      )
      .subscribe(columnsRemote => {
        // col to render
        let columnsToRender: ITableColumn[] = [];
        const remainingColumns: ITableColumn[] = [];
        if (columnsRemote.length <= 0) {
          this.allColumnsToBind.forEach(col => {
            if (col.locked || col.defaultShow) {
              columnsToRender.push(col);
            } else {
              remainingColumns.push(col);
            }
          });
        } else {
          // store col order to reorder later
          const cols = columnsRemote.map((c, index) => ({
            ...c,
            order: index,
          }));
          this.allColumnsToBind.forEach(col => {
            const found = cols.find(c => c.key === col.key);
            if (found) {
              columnsToRender.push({
                ...col,
                order: found.order,
                defaultShow: true,
              });
            } else {
              remainingColumns.push({
                ...col,
                defaultShow: false,
              });
            }
          });

          columnsToRender = columnsToRender.sort(compareFnAsc).map(col => {
            const { order, ...oldCol } = col;
            return oldCol;
          });
        }

        if (this.customRenders) {
          this.customRenders.forEach(cRender => {
            const foundCol = columnsToRender.find(col =>
              cRender.compareFn(col),
            );
            if (foundCol) {
              foundCol.render = cRender.render;
            }
          });
        }

        this.allColumnsToBind = [...remainingColumns, ...columnsToRender];
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onColumnsOrderChanged({
    newCols = [],
  }: {
    oldCols: ITableColumn[];
    newCols: ITableColumn[];
  }) {
    const columnsToUpdate: Pick<ITableColumn, 'title' | 'key'>[] = newCols.map(
      normalizeDataToUpdate,
    );
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            columnsToUpdate,
          ),
        ),
        takeUntil(this.destroyed$),
      )
      .subscribe({
        next: () => { },
      });
  }

  onResetColumnSettings() {
    const columnsToUpdate: Pick<
      ITableColumn,
      'title' | 'key'
    >[] = this.allColumns
      .filter(col => col.defaultShow || col.locked)
      .map(normalizeDataToUpdate);
    this.appCtx.employeeId$
      .pipe(
        mergeMap((empId: string) =>
          this.empService.updateColumnSettingsForReport(
            empId,
            this.reportId,
            columnsToUpdate,
          ),
        ),
        takeUntil(this.destroyed$),
      )
      .subscribe({
        next: () => { },
      });
  }
}
